import { IRegisterable, IUpdateable, RegistrationResult } from "./interfaces/GameObject";
import { WebSocketManager } from "./network/WebSocket";
import { ServerAction, ServerRequest, ServerMsg } from "./network/BackendTypes";
import { Character } from "./player/Character";

enum GameManagerAction {
};

type GameManagerMsg = {
    action: GameManagerAction | ServerRequest
    [ key: string ]: any;
}

export class GameManager implements IUpdateable {
    public static readonly websocketManager: WebSocketManager = new WebSocketManager(
        `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.hostname}:8000/ws`
    );
    public static readonly KeyInputs: Map<string, boolean> = new Map();

    private static instance: GameManager
    private static updateables: Array<IUpdateable> = [];
    private static gameObjects: Map<string, IRegisterable> = new Map();

    private constructor() {
        document.addEventListener("keydown", (event) => {
            GameManager.KeyInputs.set(event.key, true);
        });

        document.addEventListener("keyup", (event) => {
            GameManager.KeyInputs.set(event.key, false);
        });

        GameManager.websocketManager.subscribe(ServerAction.JOIN, (msg: ServerMsg) => {
            console.log("Another player joined!");
        });

        GameManager.websocketManager.subscribe(ServerAction.REGISTER_EXTERNAL, (msg: ServerMsg) => {
            console.log(msg.obj);
            GameManager.registerGameObject(msg.obj, false, msg.id);
        });
    }

    public update(deltaTime: number): void {
        for (const obj of GameManager.updateables) {
            obj.update(deltaTime);
        }
    }

    public static getHandle(): GameManager {
        if (!GameManager.instance) {
            GameManager.instance = new GameManager();
        }
        return GameManager.instance;
    }

    public static registerGameObject(obj: IRegisterable, locally: boolean, importId?: string): void {
        const id = importId ?? crypto.randomUUID();
        const res = obj.register(id, locally);
        
        if (res === RegistrationResult.ALREADY_REGISTERED)
            return;

        if (res !== RegistrationResult.FAILURE)
            GameManager.gameObjects.set(id, obj);

        if (res === RegistrationResult.UPDATEABLE)
            GameManager.updateables.push(obj as unknown as IUpdateable);
    }

    public static registerExternal(id: string, obj: any): void {
        GameManager.websocketManager.publish("b-gm", {
            action: ServerRequest.REGISTER_EXTERNAL,
            msg: { id, obj }
        } as GameManagerMsg);
    }
}