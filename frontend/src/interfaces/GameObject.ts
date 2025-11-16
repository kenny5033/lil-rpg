export interface IUpdateable {
    update(deltaTime: number): void;
}

export enum RegistrationResult {
    FAILURE,
    UPDATEABLE,
    ALREADY_REGISTERED
}

export interface IRegisterable {
    register(id: string, local: boolean): RegistrationResult;
}

/* game objects shared over the network */
export interface IShared {
    share(): void;
}