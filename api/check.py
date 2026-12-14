"""Integration test against an isolated development DB and running API."""
import http.cookiejar
import subprocess
import urllib.request
import urllib.error
import uuid


def key(subject):
    return subprocess.check_output(
        ["./target/debug/open-school", "issue-key", subject], text=True
    ).strip()


def browser():
    return urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())
    )


def request(client, method, route, data=None, expected=200):
    req = urllib.request.Request(
        "http://127.0.0.1:8080/" + route,
        None if data is None else data.encode(),
        {"X-Study-Desk": "1", "Content-Type": "text/plain"},
        method=method,
    )
    try:
        response = client.open(req, timeout=5)
    except urllib.error.HTTPError as err:
        response = err
    assert response.status == expected, (route, response.status)
    return response.read().decode()


alice, bob = browser(), browser()
name = str(uuid.uuid4())
old = key(name)
request(alice, "GET", "notebook", expected=401)
request(alice, "POST", "login", old)
request(alice, "PUT", "notebook", "Alice only", 204)
request(bob, "POST", "login", key(str(uuid.uuid4())))
assert request(bob, "GET", "notebook") == ""
request(bob, "PUT", "notebook", "Bob only", 204)
assert request(alice, "GET", "notebook") == "Alice only"
replacement = key(name)
request(alice, "GET", "notebook", expected=401)
request(alice, "POST", "login", old, 401)
request(alice, "POST", "login", replacement)
assert request(alice, "GET", "notebook") == "Alice only"
request(alice, "POST", "logout", "")
request(alice, "PUT", "notebook", "unauthorised", 401)
print("Isolation, recovery and logout passed")
