import { NexusType } from "..";
import stringhash from "../Internal/hash";
import { int32, NetworkEncoding } from "./NetworkEncoding";
import { NetworkType } from "./NetworkType";

export function NexusLiteral<const T extends readonly defined[]>(
	...values: T
): NexusType.Serializable<T[number], int32> {
	return {
		Flags: 0,
		Encoding: NetworkEncoding.UInt8,
		Serializer: {
			Serialize: (value) => {
				return values.indexOf(value);
			},
			Deserialize: (value) => {
				return values[value];
			},
		},
	};
}

type StringEnumLike<T> = { readonly [P in keyof T]: T[P] & string };
type IntEnumLike<T> = { readonly [P in keyof T]: T[P] & number };

const strEnumCache = new Map<object, NetworkType.Serializable<any, int32>>();
export function NexusStringEnum<T extends object>(
	enumObject: StringEnumLike<T>,
): NetworkType.Serializable<T[keyof T], int32> {
	const cached = strEnumCache.get(enumObject);
	if (cached) return cached;

	const hashToKey = new Map<number, string>();

	const valueToKey = new Map<string, string>();
	const keyToHash = new Map<string, number>();
	const values = new Array<string>();

	for (const [key, value] of pairs<{ [P in string]: string }>(enumObject)) {
		const keyHash = stringhash(value); // will give us the key
		hashToKey.set(keyHash, key);
		keyToHash.set(key, keyHash);
		valueToKey.set(value, key);
		values.push(value);
	}

	const networkType = {
		Flags: 0,
		Serializer: {
			Serialize(value: T[keyof T]): int32 {
				const key = valueToKey.get(value as string);
				assert(key !== undefined, `Failed to get key for '${value}'`);

				const hash = keyToHash.get(key);
				assert(hash !== undefined, `Failed to get hash for key '${value}'`);
				return hash;
			},
			Deserialize(value: int32): T[keyof T] {
				const key = hashToKey.get(value);
				assert(key !== undefined, `Failed to get key matching hash: ${value}`);
				return enumObject[key as keyof typeof enumObject];
			},
		},
		Encoding: NetworkEncoding.Int32,
	} satisfies NetworkType.Serializable<T[keyof T], int32>;

	table.freeze(networkType);
	strEnumCache.set(enumObject, networkType);
	return networkType;
}

const intEnumCache = new Map<object, NetworkType<any, int32>>();
export function NexusIntEnum<const T>(value: IntEnumLike<T>, isFlags: boolean = false): NetworkType<T, int32> {
	const cached = intEnumCache.get(value);
	if (cached) return cached;

	const intEnumType = {
		Flags: 0,
		Encoding: NetworkEncoding.Int32,
	} satisfies NetworkType<T, int32>;

	table.freeze(intEnumType);
	intEnumCache.set(value, intEnumType);
	return intEnumType;
}
