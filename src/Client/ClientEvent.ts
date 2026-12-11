import {
	TransformFromBuffer,
	TransformFromNetworkArguments,
	TransformToBuffer,
	TransformToNetworkArguments,
} from "../Buffers/Transform";
import { RemotesFolder } from "../Internal";
import { GetRbxNetEventId } from "../Internal/InternalId";
import { ConfigFlags, NOM } from "../NetworkObjectModel";
import { NetworkType } from "../Types/NetworkType";
import { ClientListenerEvent, ClientSenderEvent } from "./ClientNetworkTypes";

function CreateClientEventCallback<T extends ReadonlyArray<unknown>>(
	argl: NetworkType.ToTypeArray<T>,
	callback: (...args: T) => void,
	compression: CastsToEnum<Enum.CompressionAlgorithm> | undefined,
) {
	return (buffer: buffer, data: defined[] | undefined) => {
		assert(typeIs(buffer, "buffer"));
		assert(data === undefined || typeIs(data, "table"));

		const args = TransformFromNetworkArguments(buffer, data, argl, compression);
		callback(...(args as T));
	};
}

const RunService = game.GetService("RunService");

export class NexusClientEvent<T extends ReadonlyArray<unknown>>
	implements ClientSenderEvent<T>, ClientListenerEvent<T>
{
	private instance: RemoteEvent<(buffer: buffer, xData: defined[] | undefined) => void>;
	private readonly arguments: NetworkType.ToTypeArray<T>;
	private compression?: CastsToEnum<Enum.CompressionAlgorithm>;

	public constructor(name: string, declaration: NOM.ClientEventDeclaration<T>) {
		name = NOM.hasConfigFlag(declaration.Config.Flags, ConfigFlags.RuntimeHashNames)
			? string.format("%.X", GetRbxNetEventId(name))
			: name;

		const object = RemotesFolder.WaitForChild(name);
		assert(object.IsA("RemoteEvent"));
		this.instance = object;
		this.arguments = declaration.Arguments as NetworkType.ToTypeArray<T>;
		this.compression = declaration.Config.Compression;

		table.freeze(this);
	}

	public Connect(callback: (...args: T) => void): RBXScriptConnection {
		const cb = CreateClientEventCallback(this.arguments, callback, this.compression);
		return this.instance.OnClientEvent.Connect(cb as Callback);
	}

	public Once(callback: (...args: T) => void): RBXScriptConnection {
		const connection = this.Connect((...args) => {
			callback(...args);
			connection.Disconnect();
		});
		return connection;
	}

	public Wait() {
		const result = this.instance.OnClientEvent.Wait();
		const [buf, xData] = result;

		const res = TransformFromNetworkArguments(
			buf as buffer,
			xData as defined[] | undefined,
			this.arguments,
			this.compression,
		) as T;

		return $tuple(...res);
	}

	public SendToServer(...args: T): void {
		const [buffer, xData] = TransformToNetworkArguments(args as never, this.arguments, this.compression);
		this.instance.FireServer(buffer, xData);
	}
}
