/* actions from the server */
export enum ServerAction {
    JOIN = "join",
    REGISTER_EXTERNAL = "reg_ext"
}

/* request to the server */
export enum ServerRequest {
    JOIN = "join",
    REGISTER_EXTERNAL = "reg_ext"
}

/* message from the server */
export type ServerMsg = {
    action: ServerAction;
    [ key: string ]: any;
}