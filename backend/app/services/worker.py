"""Local queue smoke test. No tools, external calls or model execution."""
import os
from redis import Redis

def main():
    queue = Redis.from_url(os.environ["REDIS_URL"], socket_timeout=30)
    while True:
        job = queue.blpop("onboard:ping", timeout=10)
        if job:
            queue.incr("onboard:ack")

if __name__ == "__main__":
    main()
