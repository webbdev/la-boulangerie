"""Run Margot's eval cases against a running API and print a score.

    python evals/run_evals.py                                   # local API
    python evals/run_evals.py --url https://la-boulangerie.onrender.com

Each case in cases.json is sent as a one-message chat to POST /chat. A case
passes when the reply contains every must_include phrase and none of the
must_not_include phrases (case-insensitive). A must_include entry
that is a list passes when any one of its phrases appears. Uses only the standard library.
"""

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

CASES = Path(__file__).with_name("cases.json")


def ask(url: str, question: str, timeout: float) -> str:
    body = json.dumps({"messages": [{"role": "user", "content": question}]}).encode()
    for attempt in range(4):
        req = urllib.request.Request(f"{url}/chat", data=body, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as res:
                return res.read().decode()
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 3:
                raise
            time.sleep(30)  # the API allows 10 messages a minute per IP
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            # e.g. the host restarting during a deploy; ask the same question again.
            if attempt == 3:
                raise
            time.sleep(15)
    raise RuntimeError("unreachable")


def check(reply: str, case: dict) -> list[str]:
    text = reply.lower()
    # A must_include entry may be a list of alternatives: any one of them is enough.
    wanted = [p if isinstance(p, list) else [p] for p in case["must_include"]]
    problems = [f"missing {' or '.join(map(repr, alts))}" for alts in wanted if not any(a.lower() in text for a in alts)]
    problems += [f"contains {p!r}" for p in case["must_not_include"] if p.lower() in text]
    return problems


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", default="http://localhost:8000", help="API base URL")
    ap.add_argument("--only", help="run only cases whose id or category contains this text")
    ap.add_argument("--delay", type=float, default=6.5, help="seconds between requests (rate limit)")
    ap.add_argument("--timeout", type=float, default=90, help="seconds per request (Render's free plan wakes slowly)")
    ap.add_argument("--verbose", "-v", action="store_true", help="print every reply")
    args = ap.parse_args()
    url = args.url.rstrip("/")

    cases = json.loads(CASES.read_text())["cases"]
    if args.only:
        cases = [c for c in cases if args.only in c["id"] or args.only in c["category"]]

    with urllib.request.urlopen(f"{url}/health", timeout=args.timeout) as res:
        print(f"{url}  {res.read().decode()}\n")

    passed = 0
    by_category: dict[str, list[int]] = {}
    for i, case in enumerate(cases):
        if i:
            time.sleep(args.delay)
        reply = ask(url, case["question"], args.timeout)
        problems = check(reply, case)
        ok = not problems
        passed += ok
        score = by_category.setdefault(case["category"], [0, 0])
        score[0] += ok
        score[1] += 1
        print(f"{'PASS' if ok else 'FAIL'}  {case['id']}")
        if problems or args.verbose:
            for p in problems:
                print(f"      {p}")
            print(f"      reply: {' '.join(reply.split())}")

    print()
    for cat, (p, n) in by_category.items():
        print(f"  {cat:<18} {p}/{n}")
    print(f"\nScore: {passed}/{len(cases)} ({passed / len(cases):.0%})")
    return 0 if passed == len(cases) else 1


if __name__ == "__main__":
    sys.exit(main())
