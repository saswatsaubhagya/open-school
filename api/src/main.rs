use axum::{extract::State, http::StatusCode, routing::get, Router};
use std::time::Duration;
use tokio_postgres::NoTls;

async fn ready(url: &str) -> Result<bool, tokio_postgres::Error> {
    let (client, connection) = tokio_postgres::connect(url, NoTls).await?;
    tokio::spawn(async move {
        let _ = connection.await;
    });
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
    let app = Router::new().route("/health", get(health)).with_state(url);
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
