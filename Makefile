.PHONY: server client install

install:
	cd server && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
	cd client && npm install

server:
	cd server && . .venv/bin/activate && uvicorn app.main:app --reload --port 8000

client:
	cd client && npm run dev
