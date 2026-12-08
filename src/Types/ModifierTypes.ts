import { NetworkType } from "./NetworkType";
import { NetworkEncoder, NetworkEncoding } from "./NetworkEncoding";
import { NetworkSerialization } from "../Serialization";
import { NexusType } from "..";

export function NexusNullable<TType extends NetworkType.Defined>(
	nt: TType,
): NetworkType.Serializable<NexusType.In<TType> | undefined, NexusType.Out<TType> | undefined> {
	return {
		Flags: 0,
		Serializer: {
			Serialize: (value) => {
				if (value !== undefined) return NetworkSerialization.Serialize(nt, value);
				return undefined;
			},
			Deserialize: (value) => {
				if (value !== undefined) return NetworkSerialization.Deserialize(nt, value);
				return undefined;
			},
		},
		Encoding: NetworkEncoding.Nullable(nt.Encoding) as NetworkEncoder<NexusType.Out<TType>>,
	};
}
