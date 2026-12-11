import { NetworkType } from "./NetworkType";
import { NetworkEncoder, NetworkEncoding } from "./NetworkEncoding";
import { NetworkSerialization } from "../Serialization";
import { NexusType } from "..";

export function NexusNullable<TType extends NetworkType.Defined>(
	networkType: TType,
): NetworkType.Serializable<NexusType.In<TType> | undefined, NexusType.Out<TType> | undefined> {
	return {
		Flags: 0,
		Serializer: {
			Serialize: (value) => {
				if (value !== undefined) return NetworkSerialization.Serialize(networkType, value);
				return undefined;
			},
			Deserialize: (value) => {
				if (value !== undefined) return NetworkSerialization.Deserialize(networkType, value);
				return undefined;
			},
		},
		Encoding: NetworkEncoding.Nullable(networkType.Encoding) as NetworkEncoder<NexusType.Out<TType>>,
	};
}

// type ArrayToUnion<T extends unknown[]> = T[number];

// export type NexusVariant<T extends NetworkType.Defined[]> = NetworkType.Serializable<
// 	NetworkType.In<ArrayToUnion<T>>,
// 	[number, NetworkType.Out<ArrayToUnion<T>>]
// >;
// export function NexusVariant<const T extends NetworkType.Defined[]>(...variantTypes: T): NexusVariant<T> {
// 	return {
// 		Flags: 0,
// 		Serializer: {
// 			Serialize: (value) => {
// 				throw `TODO`;
// 			},
// 			Deserialize: (value) => {
// 				throw `TODO`;
// 			},
// 		},
// 		Encoding: undefined!,
// 	};
// }
