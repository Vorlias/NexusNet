export interface ServerListenerEvent<CallArguments extends ReadonlyArray<unknown>> {
	/**
	 * Connects a callback function to this event, in which if any events are recieved by the client will be called.
	 * @param callback The callback function
	 */
	Connect(callback: (player: Player, ...args: CallArguments) => void): RBXScriptConnection;

	/**
	 * Connects a callback once to this event, then disconnects it after the callback has been invoked
	 * @param callback The callback function
	 */
	Once(callback: (player: Player, ...args: CallArguments) => void): RBXScriptConnection;

	/**
	 * Waits until it a network message is received by the client
	 */
	Wait(): LuaTuple<[Player, ...Writable<CallArguments>]>;
}

/**
 * Interface for server sender events
 */
export interface ServerSenderEvent<CallArguments extends ReadonlyArray<unknown>> {
	/**
	 * Sends an event to all players on the server
	 * @param args The arguments to send to the players
	 */
	SendToAllPlayers(...args: CallArguments): void;

	/**
	 * Sends an event to all players on the server except the specified player
	 * @param targetOrTargets The blacklist
	 * @param args The arguments
	 */
	SendToAllPlayersExcept(targetOrTargets: Player | Array<Player>, ...args: CallArguments): void;

	/**
	 * Sends an event to the specified player
	 * @param target The player
	 * @param args The arguments to send to the player
	 */
	SendToPlayer(target: Player, ...args: CallArguments): void;

	/**
	 * Sends an event to the specified players on the server
	 * @param targets The players
	 * @param args The arugments to send to these players
	 */
	SendToPlayers(targets: Array<Player>, ...args: CallArguments): void;
}

export interface ServerBidirectionalEvent<CallArguments extends ReadonlyArray<unknown>>
	extends ServerListenerEvent<CallArguments>, ServerSenderEvent<CallArguments> {}

export type ServerEventLike = ServerListenerEvent<never> | ServerSenderEvent<never>;
export type ServerFunctionLike = ServerListenerFunction<never, never>;

/**
 * Interface for client listening events
 */
export interface ServerListenerFunction<CallArguments extends ReadonlyArray<unknown>, TRet> {
	/**
	 * Connects a callback function to this event, in which if any events are recieved by the server will be called.
	 * @param callback The callback function
	 */
	SetCallback(callback: (target: Player, ...args: CallArguments) => TRet): void;
}

export interface ServerBroadcaster<TMessage extends ReadonlyArray<unknown>> {
	/**
	 *  Broadcasts the given messages to all servers in this game
	 * @param message
	 */
	BroadcastAllServers(...message: TMessage): void;
	/**
	 * Broadcasts this message to a specific server
	 * @param targetServerId The server id
	 * @param message The message to broadcast
	 */
	BroadcastToServer(targetServerId: string, ...message: TMessage): void;
	/**
	 * Connects to any broadcasted messages from other servers
	 * @param callback The callback function
	 */
	Connect(callback: (sourceServerId: string, ...message: TMessage) => void): RBXScriptConnection;
}
