use crate::connect;
use axum::{
    extract::{DefaultBodyLimit, State},
    http::{header, HeaderMap, StatusCode},
    routing::{get, post},
    Router,
};
use sha2::{Digest, Sha256};

type Error = StatusCode;
const DOWN: Error = StatusCode::SERVICE_UNAVAILABLE;
const DENIED: Error = StatusCode::UNAUTHORIZED;

fn token() -> String {
    let mut bytes = [0u8; 32];
    getrandom::fill(&mut bytes).expect("OS randomness required");
    bytes.iter().map(|n| format!("{n:02x}")).collect()
}
fn digest(value: &str) -> Vec<u8> {
    Sha256::digest(value.as_bytes()).to_vec()
}

// Administrative recovery rotates the credential and revokes existing sessions.
pub async fn issue(url: &str, subject: &str) -> Result<(), tokio_postgres::Error> {
    let mut db = connect(url).await?;
    let tx = db.transaction().await?;
    let key = token();
    tx.execute("INSERT INTO learners(id,subject_id) VALUES(gen_random_uuid(),$1) ON CONFLICT(subject_id) DO NOTHING",&[&subject]).await?;
    tx.query_one(
        "SELECT id FROM learners WHERE subject_id=$1 FOR UPDATE",
        &[&subject],
    )
    .await?;
    tx.execute("INSERT INTO workspaces SELECT gen_random_uuid(), id, 'Private notebook' FROM learners WHERE subject_id=$1 AND NOT EXISTS(SELECT FROM workspaces WHERE owner_id=learners.id)",&[&subject]).await?;
    tx.execute("INSERT INTO access_keys SELECT id,$2 FROM learners WHERE subject_id=$1 ON CONFLICT(learner_id) DO UPDATE SET digest=excluded.digest",&[&subject,&digest(&key)]).await?;
    tx.execute(
        "DELETE FROM sessions WHERE learner_id=(SELECT id FROM learners WHERE subject_id=$1)",
        &[&subject],
    )
    .await?;
    tx.commit().await?;
    println!("{key}");
    Ok(())
}

fn check(headers: &HeaderMap) -> Result<(), Error> {
    if headers.get("x-study-desk").is_some_and(|v| v == "1") {
        Ok(())
    } else {
        Err(StatusCode::FORBIDDEN)
    }
}
fn session(headers: &HeaderMap) -> Result<Vec<u8>, Error> {
    check(headers)?;
    headers
        .get(header::COOKIE)
        .and_then(|c| c.to_str().ok())
        .and_then(|s| {
            s.split(';')
                .find_map(|part| part.trim().strip_prefix("school_session="))
        })
        .map(digest)
        .ok_or(DENIED)
}
fn cookie(value: &str, age: u32) -> [(header::HeaderName, String); 1] {
    let secure = if std::env::var("SCHOOL_SECURE_COOKIE").as_deref() == Ok("1") {
        "; Secure"
    } else {
        ""
    };
    [(
        header::SET_COOKIE,
        format!("school_session={value}; Path=/; Max-Age={age}; SameSite=Strict; HttpOnly{secure}"),
    )]
}
async fn login(
    State(url): State<String>,
    h: HeaderMap,
    key: String,
) -> Result<impl axum::response::IntoResponse, Error> {
    check(&h)?;
    if key.len() != 64 {
        return Err(DENIED);
    }
    let db = connect(&url).await.map_err(|_| DOWN)?;
    let value = token();
    let n=db.execute("INSERT INTO sessions SELECT $1,learner_id,now()+interval '8 hours' FROM access_keys WHERE digest=$2 FOR SHARE",&[&digest(&value),&digest(&key)]).await.map_err(|_|DOWN)?;
    if n == 0 {
        return Err(DENIED);
    }
    Ok((cookie(&value, 28800), ""))
}
async fn logout(
    State(url): State<String>,
    h: HeaderMap,
) -> Result<impl axum::response::IntoResponse, Error> {
    check(&h)?;
    if let Ok(id) = session(&h) {
        connect(&url)
            .await
            .map_err(|_| DOWN)?
            .execute("DELETE FROM sessions WHERE digest=$1", &[&id])
            .await
            .map_err(|_| DOWN)?;
    }
    Ok((cookie("", 0), ""))
}

async fn read(State(url): State<String>, h: HeaderMap) -> Result<String, Error> {
    let id = session(&h)?;
    let db = connect(&url).await.map_err(|_| DOWN)?;
    let row=db.query_opt("SELECT coalesce(n.body,'') FROM sessions s JOIN workspaces w ON s.learner_id=w.owner_id LEFT JOIN notebooks n ON w.id=n.workspace_id WHERE s.digest=$1 AND s.expires_at>now() ORDER BY w.id LIMIT 1",&[&id]).await.map_err(|_|DOWN)?.ok_or(DENIED)?;
    Ok(row.get(0))
}
async fn write(State(url): State<String>, h: HeaderMap, body: String) -> Result<StatusCode, Error> {
    let id = session(&h)?;
    if body.chars().count() > 16000 || body.contains('\0') {
        return Err(StatusCode::BAD_REQUEST);
    }
    let db = connect(&url).await.map_err(|_| DOWN)?;
    let n=db.execute("INSERT INTO notebooks SELECT w.id,$2 FROM sessions s JOIN workspaces w ON s.learner_id=w.owner_id WHERE s.digest=$1 AND s.expires_at>now() ORDER BY w.id LIMIT 1 ON CONFLICT(workspace_id) DO UPDATE SET body=excluded.body",&[&id,&body]).await.map_err(|_|DOWN)?;
    if n == 0 {
        return Err(DENIED);
    }
    Ok(StatusCode::NO_CONTENT)
}
pub fn routes() -> Router<String> {
    Router::new()
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/notebook", get(read).put(write))
        .layer(DefaultBodyLimit::max(65536))
        .layer(axum::middleware::map_response(
            |mut res: axum::response::Response| async move {
                res.headers_mut().insert(
                    header::CACHE_CONTROL,
                    axum::http::HeaderValue::from_static("private, no-store"),
                );
                res
            },
        ))
}
