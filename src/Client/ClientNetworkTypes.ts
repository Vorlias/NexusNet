export interface ClientListenerEvent<CallArguments extends ReadonlyArray<unknown>> {
	/**
	 * Connects a callback function to this event, in which if any events are recieved by the server will be called.
	 * @param callback The callback function
	 */
	Connect(callback: (...args: CallArguments) => void): RBXScriptConnection;

	/**
	 * Connects a callback once to this event, then disconnects it after the callback has been invoked
	 * @param callback The callback function
	 */
	Once(callback: (...args: CallArguments) => void): RBXScriptConnection;

	/**
	 * Waits until it a network message is received by the server
	 */
	Wait(): LuaTuple<Writable<CallArguments>>;
}

/**
 * Interface for client sender events
 */
export interface ClientSenderEvent<CallArguments extends ReadonlyArray<unknown>> {
	/**
	 * Sends an event to the server with the specified arguments
	 * @param args The arguments
	 */
	SendToServer(...args: CallArguments): void;
}

export interface ClientBidirectionalEvent<CallArguments extends ReadonlyArray<unknown>>
	extends ClientSenderEvent<CallArguments>, ClientListenerEvent<CallArguments> {}

export type ClientEventLike = ClientListenerEvent<never> | ClientSenderEvent<never>;
export type ClientFunctionLike = ClientInvokeFunction<never, never>;

/**
 * Interface for client sender events
 */
export interface ClientInvokeFunction<CallArguments extends ReadonlyArray<unknown>, TRet extends unknown> {
	/**
	 * Sends a function call to the server with the specified arguments and returns it asynchronously
	 * @param args The arguments
	 * @yields
	 */
	SendToServer(...args: CallArguments): TRet;

	/**
	 * Sends a function call to the server with the specified arguments and returns it asynchronously
	 * @param args The arguments
	 * @async
	 */
	SendToServerAsync(...args: CallArguments): Promise<TRet>;
}
