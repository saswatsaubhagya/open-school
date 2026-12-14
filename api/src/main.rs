use axum::{extract::State, http::StatusCode, routing::get, Router};
use std::time::Duration;
use tokio_postgres::NoTls;

mod private;

async fn connect(url: &str) -> Result<tokio_postgres::Client, tokio_postgres::Error> {
    let (client, connection) = tokio_postgres::connect(url, NoTls).await?;
    tokio::spawn(async move {
        let _ = connection.await;
    });
    Ok(client)
}

async fn ready(url: &str) -> Result<bool, tokio_postgres::Error> {
    let client = connect(url).await?;
    let row = client
        .query_one(
            "SELECT to_regclass('public.pages') IS NOT NULL AND EXISTS
             (SELECT FROM pg_extension WHERE extname='vector')",
            &[],
        )
        .await?;
    Ok(row.get(0))
}

async fn health(State(url): State<String>) -> (StatusCode, &'static str) {
    match tokio::time::timeout(Duration::from_secs(3), ready(&url)).await {
        Ok(Ok(true)) => (StatusCode::OK, "ready"),
        _ => (StatusCode::SERVICE_UNAVAILABLE, "database unavailable"),
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://postgres:localdev@127.0.0.1/school".into());
    if let Some(command) = std::env::args().nth(1) {
        if command != "issue-key" {
            return Err(std::io::Error::other("expected issue-key <subject>"));
        }
        let subject = std::env::args()
            .nth(2)
            .filter(|s| !s.is_empty())
            .ok_or_else(|| std::io::Error::other("missing subject"))?;
        return private::issue(&url, &subject)
            .await
            .map_err(std::io::Error::other);
    }
    let app = Router::new()
        .merge(private::routes())
        .route("/health", get(health))
        .with_state(url);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:8080").await?;
    axum::serve(listener, app).await
}

#[tokio::test]
async fn invalid_database_is_unavailable() {
    assert_eq!(
        health(State("invalid".into())).await.0,
        StatusCode::SERVICE_UNAVAILABLE
    );
}
