import os
import json
from enum import Enum
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
from sqlalchemy import create_engine, text

app = FastAPI()

# Read DB connection info from env (set by docker-compose)
DB_USER = os.getenv('DATABASE_USER', 'postgres')
DB_PASS = os.getenv('DATABASE_PASSWORD', 'postgres')
DB_HOST = os.getenv('DATABASE_HOST', 'localhost')
DB_PORT = os.getenv('DATABASE_PORT', '5432')
DB_NAME = os.getenv('DATABASE_NAME', 'app_db')

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# Simple engine for short-lived queries (no ORM session management here)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)


class ConnectionManager:
    """Simple manager to keep WebSocket connections for echo/broadcast."""

    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        try:
            self.active_connections.remove(websocket)
        except ValueError:
            pass

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in list(self.active_connections):
            await connection.send_text(message)


manager = ConnectionManager()


@app.get("/")
async def get_index():
    return HTMLResponse("<html><body><h3>WebSocket endpoint is /ws</h3></body></html>")


@app.get('/health/db')
def db_health():
    try:
        with engine.connect() as conn:
            result = conn.execute(text('SELECT 1')).scalar()
            return {"db_ok": bool(result == 1)}
    except Exception as e:
        return {"db_ok": False, "error": str(e)}

class TopicResult:
    requesting_broadcast: bool = False
    from_game_object: bool = False
    game_object_id: str | None = None
    from_game_manager: bool = False

def parse_topic(topic: str):
    res = TopicResult()

    # level 1
    if topic.startswith(prefix := "b-"):
        res.requesting_broadcast = True
        topic = topic.removeprefix(prefix)

    # level 2
    if topic.startswith(prefix := "go-"):
        res.from_game_object = True
        res.game_object_id = topic = topic.removeprefix(prefix)
        return res
    
    if topic.startswith(prefix := "gm-"):
        res.from_game_manager = True

    return res 

class ServerAction(Enum):
    JOIN = "join"
    REGISTER_EXTERNAL = "reg_ext"

class ServerRequest(Enum):
    JOIN = "join"
    REGISTER_EXTERNAL = "reg_ext"

class ServerMsg():
    action: ServerAction

@app.websocket('/ws')
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            json_data = json.loads(data)
            topic = json_data.get("topic")
            msg = json_data.get("msg")

            topic_res = parse_topic(topic)
            reply: str

            if topic_res.from_game_object:
                reply = json.dumps({
                    topic: topic_res.game_object_id,
                    msg: msg
                }) 
            
            elif topic_res.from_game_manager:
                match(msg.action):
                    case(ServerRequest.JOIN):
                        reply_obj = {
                            topic: ServerAction.JOIN,
                            msg: ""
                        }
                    
                reply = json.dumps(reply_obj)

            if topic_res.requesting_broadcast:
                await manager.broadcast(reply)
            else:
                await manager.send_personal_message(reply, websocket)

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
