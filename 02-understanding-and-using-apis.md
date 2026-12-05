# Domain 2 – Understanding and Using APIs (20%)

## 2.1 Building a REST API request from documentation

A REST request has five parts: **method + URL + headers + body (optional) + authentication**.

```text
https://api.meraki.com:443/api/v1/networks/N_123/clients?timespan=86400&perPage=50
\___/  \____________/ \_/ \____________________________/ \______________________/
scheme      host     port        path (resource)           query parameters
```

- **Path parameters** are part of the path: `/networks/{networkId}/clients`.
- **Query parameters** come after `?` as `key=value` pairs separated by `&`. Use them for filtering, sorting and paging: `GET /items?state=active`, `GET /rooms?sortBy=lastactivity`.
- URL encoding: a space becomes `+` or `%20`, and a comma becomes `%2C`. Example: `?from=New+York%2C+NY&to=Boston%2C+MA`.

### HTTP methods and CRUD

| CRUD | Method | Idempotent? | Notes |
| --- | --- | --- | --- |
| Create | **POST** | No | Creates a resource. Usually returns **201** and a `Location` header. |
| Read | **GET** | Yes | Read only; no body |
| Update (replace whole resource) | **PUT** | Yes | Creates it if it does not exist |
| Update (change some fields) | **PATCH** | Not guaranteed | Merges changes |
| Delete | **DELETE** | Yes | Often returns 204 |
| – | HEAD / OPTIONS | Yes | Headers only / list the allowed methods |

"Idempotent" means sending the same request many times leaves the same end result.

### Common headers

| Header | Meaning |
| --- | --- |
| `Content-Type: application/json` | Format of the body **I am sending** |
| `Accept: application/json` | Format **I want back** (`application/xml`, `application/yang-data+json`, …) |
| `Authorization: Basic <base64>` / `Bearer <token>` | Credentials |
| `X-Auth-Token: <token>` | Custom token header (Catalyst Center / DNA Center, APIC-EM) |
| `Cookie` / `Set-Cookie` | Session cookies (ACI, UCS Manager, SD-WAN) |
| `Retry-After` | How long to wait. Sent with **429** (rate limit) or 503. |
| `Link` | URL of the next page (pagination) |
| `Location` | URL of the newly created resource (with 201) |
| `Cache-Control`, `ETag`, `Last-Modified` | Caching |

Steps to call a REST API from a script, in order:

1. Import the libraries (`requests`, `json`).
2. Declare the variables (URL, headers, payload, credentials).
3. Send the HTTP request.
4. Format and display the response (`response.json()`).
5. Parse out the field you need (for example, the token or service ticket).

### cURL flags

| Flag | Meaning |
| --- | --- |
| `-X POST` | Method |
| `-H "Header: value"` | Add a header |
| `-d '{"k":"v"}'` | Request body (data) |
| `-u user:pass` | Basic authentication |
| `-i` | Include response headers in the output |
| `-v` | Verbose (shows request and response) |
| `-k` / `--insecure` | Do not verify the TLS certificate |

```bash
curl -X GET "https://sandbox/api/v1/things" \
     -H "Accept: application/json" \
     -H "Authorization: Bearer $TOKEN"
```

## 2.2 Webhooks

- A webhook is a **push** model ("reverse API"). When an event happens, the provider sends an **HTTP POST** with a JSON body to a **URL you registered** in advance.
- Your application is the **listener** or **receiver**. It must:
  - be **running all the time**;
  - be **reachable** from the provider (a public URL; NAT and firewalls can block it. For testing, use a tunnel such as ngrok);
  - have **registered its URL** with the provider.
- Benefits: **real-time** data and **no polling**.
- Use cases: message a chat space when a deployment fails; send an email after a payment completes; alert on a device going offline.
- Webex: `POST https://webexapis.com/v1/webhooks` with `name`, `targetUrl`, `resource` (for example `messages`), `event` (for example `created`), and an optional `secret` (used to sign the payload with HMAC).
- Meraki and Webex both use **HTTP POST** to deliver webhook notifications.

## 2.3 Constraints when consuming APIs

| Constraint | What it is | How to handle it |
| --- | --- | --- |
| **Rate limiting** | Maximum calls per time period (Meraki: about 10 per second per organisation) | On HTTP **429 Too Many Requests**, wait for `Retry-After`, then back off |
| **Pagination** | Large result sets are split into pages (for example, only 25 of 550 records come back) | `max`, `perPage`, `offset`, `startingAfter`, or follow the `Link: rel="next"` header |
| Payload size limit | Maximum request or response size | 413 Payload Too Large |
| Timeouts | Slow calls get dropped | Use `timeout=`, retries, async calls |
| Authentication | Tokens expire (Catalyst Center: 60 minutes) | Refresh the token; 401 means re-authenticate |
| Caching | Responses may be stale | `Cache-Control`, `ETag` |

## 2.4 HTTP response codes

| Code | Meaning | Typical cause |
| --- | --- | --- |
| **1xx** | Informational | – |
| **200** OK | Success, with a body | GET worked |
| **201** Created | Resource created | POST or PUT worked |
| **202** Accepted | Accepted, **processing not finished yet** (asynchronous) | Catalyst Center returns a `taskId` |
| **204** No Content | Success, **no body** | PATCH, PUT or DELETE worked (common in RESTCONF) |
| **3xx** | **Redirection** | 301 Moved Permanently, 302 Found, 304 Not Modified |
| **4xx** | **Client error**: fix your request | |
| **400** Bad Request | Malformed syntax or body | Bad JSON (missing comma), bad parameter |
| **401** Unauthorized | **Not authenticated** | Credentials or token missing, wrong or expired; header misspelled |
| **403** Forbidden | Authenticated but **not allowed** | Missing permission or role |
| **404** Not Found | Wrong path or ID | Typo in the URL |
| **405** Method Not Allowed | Wrong method for that endpoint | POST to a read-only endpoint |
| **406** Not Acceptable | Server cannot produce the `Accept` format | Wrong `Accept` header |
| **409** Conflict | Resource already exists or is in a conflicting state | |
| **415** Unsupported Media Type | Wrong `Content-Type` | |
| **429** Too Many Requests | **Rate limited** | Look at `Retry-After` |
| **5xx** | **Server error**: not your fault | |
| **500** Internal Server Error | Bug on the server | |
| **502** Bad Gateway | A proxy or load balancer got a bad reply **from the backend** | Fix the server behind the load balancer |
| **503** Service Unavailable | Server overloaded or down | |
| **504** Gateway Timeout | Backend too slow | |

## 2.5 Troubleshooting with the code, request and documentation

1. Read the **status code** to find which side has the problem. 4xx means you, 5xx means the server.
2. Compare the request with the documentation, in this order:
   - **Method**: did the documentation say GET but the request used POST?
   - **URL and path**, including path parameters.
   - **Required query parameters**, such as `roomId`.
   - **Headers**: exact name `Authorization` (not `Authentication`), value `Bearer <token>`, plus `Content-Type` and `Accept`.
   - **Body**: valid JSON, required fields present.
3. Read the **response body**. It usually explains the error, for example "JSON-PARSE-ERROR" or "requires a valid access token".

Examples from the practice bank:

- 400 with "Unexpected character" means the JSON payload is badly formatted (for example, a missing comma after `"active": true`).
- 401 when the Authorization header is present and looks right means the **token has expired** or is invalid.
- 401 when the `-u` or `Authorization` header is missing means **add the credentials**.
- Header `{'Authentication': 'Bearer X'}` returns 401. The fix is `{'Authorization': 'Bearer X'}`.

## 2.6 Parts of an HTTP response

```text
HTTP/1.1 200 OK                      <- status line: protocol version + status code + reason phrase
Date: Mon, 27 Jul 2009 12:28:53 GMT  <- headers
Content-Type: application/json
Content-Length: 88
                                     <- blank line
{"id": "a123", "status": "online"}   <- body (payload)
```

The **status line** has three parts: protocol version, status code and status message. It does **not** include the method or the URL; those are in the request line.

## 2.7 API authentication methods

| Method | How it works | Example |
| --- | --- | --- |
| **Basic** | `Authorization: Basic base64(user:password)`. Base64 is **encoding, not encryption**, so always use HTTPS. | RESTCONF on IOS XE, ISE ERS, Catalyst Center token request |
| **API key** | A **static**, unique key per user or application that identifies it. Sent in a header, query string or cookie. | Meraki (`Authorization: Bearer <key>` or `X-Cisco-Meraki-API-Key`), Secure Endpoint |
| **Custom token** | **Dynamically generated**. Log in once (usually with Basic), receive a token, then send it on every call. | Catalyst Center: `POST /dna/system/api/v1/auth/token`, then `X-Auth-Token` |
| **Bearer / OAuth 2.0** | `Authorization: Bearer <access_token>`. The token comes from an OAuth flow. | Webex, XDR |
| Cookie / session | The login response sets a cookie that you send back | ACI (`APIC-cookie`), SD-WAN (`JSESSIONID`), UCS Manager |

Fill-in-the-blank from the practice bank: Basic auth for `devnet:Cisco123` means base64-encode `devnet:Cisco123` and send `Authorization: Basic <encoded>`. Credentials always go in the **headers**, not in the payload.

## 2.8 API styles

| Style | Key idea |
| --- | --- |
| **REST** | **Resource**-oriented: operations act on a resource identified by a **URL**, using HTTP verbs. Stateless. |
| **RPC** | **Action**-oriented: you call a remote function, such as `getUser()`. Examples: XML-RPC, JSON-RPC, gRPC, SOAP, NX-API CLI. |
| **Synchronous** | The client **waits (blocks)** until the response arrives. Results are available **immediately**. The user may notice lag. |
| **Asynchronous** | The call **does not block**. The server returns quickly (often 202 plus a task ID), and the result arrives later through a **callback**, polling or a webhook. The order of responses is **not** guaranteed. |

**REST architectural constraints** (six):

1. **Client-server**
2. **Stateless**: no client context is stored on the server between requests. Every request carries everything it needs.
3. **Cacheable**: responses say whether they can be cached.
4. **Uniform interface**: resources identified by URIs, standard methods, self-descriptive messages, HATEOAS.
5. **Layered system**: proxies and load balancers can sit in between.
6. **Code on demand** (optional).

SOAP is not REST. REST uses HTTP methods to represent operations and returns status codes.

## 2.9 Python `requests`

```python
import requests
import json
from requests.auth import HTTPBasicAuth

url = "https://sandboxdnac.cisco.com/dna/system/api/v1/auth/token"
resp = requests.post(url, auth=HTTPBasicAuth("devnetuser", "Cisco123!"), verify=False)
token = resp.json()["Token"]

headers = {"X-Auth-Token": token, "Accept": "application/json"}
r = requests.get("https://sandboxdnac.cisco.com/dna/intent/api/v1/network-device",
                 headers=headers, params={"family": "Switches and Hubs"}, verify=False)

if r.status_code == requests.codes.ok:      # same as r.status_code == 200
    for dev in r.json()["response"]:
        print(dev["hostname"], dev["managementIpAddress"])
else:
    r.raise_for_status()                     # raises an exception on 4xx/5xx
```

| Item | Meaning |
| --- | --- |
| `requests.get / post / put / patch / delete(url, ...)` | Send a request with that method |
| `requests.request("GET", url, headers=..., data=...)` | Generic form (appears in fill-in-the-blank questions) |
| `headers={...}` | Request headers |
| `params={...}` | Query string |
| `data=json.dumps(d)` or `json=d` | Body |
| `auth=(user, pw)` or `HTTPBasicAuth(user, pw)` | Basic auth |
| `verify=False` | Skip certificate check (sandboxes and self-signed certificates) |
| `timeout=10` | Give up after 10 seconds |
| `response.status_code` | 200, 404, … |
| `response.json()` | Body parsed into a dict or list |
| `response.text` | Body as a string |
| `response.headers` | Dict of response headers |
| `response.ok` | `True` if the code is below 400 |
| `requests.codes.ok` | 200 |

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| Only 25 of 550 records come back | Pagination |
| Mechanism for consuming large data sets | Pagination |
| Client error with a `Retry-After` header | Too many requests in a given time (429) |
| REST constraint "no client context stored on server" | Stateless |
| Two names for an app that talks to a webhook | Listener, Receiver |
| Two webhook use cases | Notify chat when a deployment fails; email after payment |
| Two requirements to use a webhook | App always running; register a URL with the provider |
| What webhooks enable | Receiving real-time data |
| Method used by Meraki and Webex for webhooks | HTTP POST |
| Check for success in `requests` | `response.status_code == requests.codes.ok` |
| Status code of a sent POST | `response.status_code` |
| JSON body of a response | `response.json()` |
| Async API traits | Does not block; uses a callback function |
| Sync vs async | With sync, results are available immediately |
| Response element used in a conditional check | Status code |
| 401 meaning | The request needs authentication |
| Payload is wrong | 400 |
| Forbidden | 403 |
| Done, nothing to return | 204 |
| 202 meaning | Accepted for processing, not yet complete |
| Client error class / success class / redirection class | 4xx / 2xx / 3xx |
| Three parts of the status line | Protocol version, status code, status message |
| Item that is a response header | `Content-Type` |
| Read a resource | GET |
| UPDATE in CRUD | PUT, PATCH |
| Filter active items on `/items` | `GET /items?state=active` |
| Webex rooms, most recent first | `?sortBy=lastactivity` |
| Custom token | A dynamically generated token is required |
| API key (choose 2) | Unique key per user or app; confirms identity |
| Basic auth placement | `headers = {'Authorization': 'Basic <b64>', ...}` |
| 401 on an XML inventory call; add two headers | `Accept: application/xml`, `Authorization: Bearer ...` |
| cURL fill-in: retrieve JSON with OAuth | `GET`, `Accept`, `Authorization` |
| REST vs RPC | REST acts on an object identified by a URL; RPC is operation-oriented |
| APIs and IT tasks | Remove repetitive manual work through automation |
| Valid MapQuest URI | `?key=KEY&from=New+York%2C+NY&to=Boston%2C+MA` (single `=`, `&` between parameters) |
| Request parts A–F drag-and-drop | Request headers, request payload, HTTP request (`-X POST url`), HTTP response (status line), response headers, response payload |

## Answer-key warnings

- **Q258** ("traceback indicates an error in the URI") marks "The SSL certificate is invalid". That is a poorly written question. Remember the general rule: a certificate error comes from a self-signed or untrusted certificate, and you can work around it with `verify=False` or `curl -k`.
