import stringhash from "../../Internal/hash";
import { NetworkSerialization, NetworkTypeSerialization } from "../../Serialization";
import { NetworkEncoder } from "../NetworkEncoding";
import { NetworkType } from "../NetworkType";
import { Identity } from "../Utility";

function getHashSortedKeys<T extends { [P in string]: NetworkType<any> }>(obj: T): Array<[string, NetworkType<any>]> {
	const arr = new Array<[string, NetworkType<any>]>();

	for (const [key, value] of pairs(obj) as IterableFunction<LuaTuple<[string, NetworkType<any>]>>) {
		arr.push([key, value]);
	}

	return arr.sort((a, b) => stringhash(tostring(a[0])) < stringhash(tostring(b[0])));
}

export interface SerializedHashTable<T extends object> extends ArrayLike<T[keyof T]> {
	readonly __nominal_hashSymbol?: unique symbol;
}

export type InputInterface<T> = Identity<{ [P in keyof T]: NetworkType.In<T[P]> }>;
export type OutputInterface<T> = Identity<{ [P in keyof T]: NetworkType.Out<T[P]> }>;

export type MapNetworkTypeInterface<T> = { [P in keyof T]: NetworkType.Serializable<T[P], any> | NetworkType<T[P]> };
function CreateHashTableSerializer<T extends object>(
	struct: MapNetworkTypeInterface<T>,
): NetworkTypeSerialization<InputInterface<MapNetworkTypeInterface<T>>, SerializedHashTable<T>> {
	const ordinal = getHashSortedKeys(struct);

	return {
		Serialize: (value) => {
			const data = new Array<unknown>(ordinal.size());

			for (let i = 0; i < ordinal.size(); i++) {
				const [key, encoder] = ordinal[i];

				const [success, err] = pcall(() => {
					data[i] = NetworkSerialization.Serialize(encoder, value[key as keyof typeof value]);
				});

				if (!success) {
					error("Failed to serialize key '" + key + "': " + tostring(err));
				}
			}

			return data as SerializedHashTable<T>;
		},
		Deserialize: (data: Array<T[keyof T]>): InputInterface<MapNetworkTypeInterface<T>> => {
			const object = {} as InputInterface<MapNetworkTypeInterface<T>>;

			// Assign properties back from the serializer
			for (let i = 0; i < ordinal.size(); i++) {
				const [key, encoder] = ordinal[i];
				const serializedValue = data[i];

				const value = NetworkSerialization.Deserialize(encoder, serializedValue);
				object[key as keyof T] = value;
			}

			return object;
		},
	};
}

function CreateHashTableBuffer<T extends object>(
	struct: MapNetworkTypeInterface<T>,
): NetworkEncoder<SerializedHashTable<T>> {
	const ordinal = getHashSortedKeys(struct);

	return {
		Name: `HashTable<{ ${ordinal.map((v) => v[0] + ": " + v[1].Encoding.Name).join(", ")} }>`,
		WriteData(data, writer) {
			for (let i = 0; i < ordinal.size(); i++) {
				const [key, encoder] = ordinal[i];

				const value = data[i + 1];

				const [result, err] = pcall(() => {
					encoder.Encoding.WriteData(value, writer);
				});

				if (!result) {
					warn(err);
					error(
						`Errored while encoding hash table key '${key}' (Encoder: ${encoder.Encoding.Name}) - see above ▲`,
					);
				}
			}
		},
		ReadData(reader) {
			const data = [] as Writable<SerializedHashTable<T>>;

			for (let i = 0; i < ordinal.size(); i++) {
				const [key, encoder] = ordinal[i];
				try {
					data[i + 1] = encoder.Encoding.ReadData(reader);
				} catch (ex) {
					warn("[HashTable] Encode exception", ex);
					error(`Failed to decode key '${key}'`);
				}
			}

			return data;
		},
	};
}

/**
 * Defines a network hash table with the given shape
 * @param shape The shape of this hash table
 *
 * E.g.
 *
 * ```ts
 * interface Person {
 * 		Name: string;
 *  	Age: number;
 * }
 * const PersonNetworkType = NexusType.HashTable<Person>({
 * 		Name: NexusType.String,
 * 		Age: NexusType.Int32,
 * })
 * ```
 */
export function NexusHashTable<T extends object>(shape: MapNetworkTypeInterface<T>): NetworkType.HashTable<T> {
	const buffer = CreateHashTableBuffer<T>(shape);
	const serializer = CreateHashTableSerializer<T>(shape);

	return {
		Serializer: serializer,
		Encoding: buffer,
		Flags: 0,
	};
}
