import { NetworkEncoding } from "./NetworkEncoding";
import { NetworkType } from "./NetworkType";
import { NexusInt32, NexusString } from "./PrimitiveTypes";

type NexusVariant<TType extends ReadonlyArray<NetworkType.Defined>> = NetworkType.Serializable<
	NetworkType.In<TType[number]>,
	readonly [number, NetworkType.Out<TType[number]>]
>;
export function NexusVariant<TType extends ReadonlyArray<NetworkType.Defined>>(...types: TType): NexusVariant<TType> {
	return {
		Flags: 0,
		Serializer: {
			Serialize: function (
				this: void,
				value: NetworkType.In<TType[number]>,
			): readonly [number, NetworkType.Out<TType[number]>] {
				throw `TODO`;
			},
			Deserialize: function (
				this: void,
				value: readonly [number, NetworkType.Out<TType[number]>],
			): NetworkType.In<TType[number]> {
				throw `TODO`;
			},
		},
		Encoding: undefined!,
	};
}
