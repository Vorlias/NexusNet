import { NetworkSerialization, NetworkTypeSerialization } from "../Serialization";
import { NexusArray, NexusMap, NexusSet, NexusFixedArray } from "./CollectionTypes";
import { SerializedHashTable, InputInterface, MapNetworkTypeInterface, NexusHashTable } from "./HashTable";
import { NexusIntEnum, NexusLiteral, NexusStringEnum } from "./LiteralTypes";
import { NexusNullable } from "./ModifierTypes";
import { float64, NetworkEncoder, NetworkEncoding } from "./NetworkEncoding";
import {
	NexusString,
	NexusInt8,
	NexusInt16,
	NexusInt32,
	NexusUInt8,
	NexusUInt16,
	NexusSingle,
	NexusDouble,
	NexusUInt32,
	NexusBool,
} from "./PrimitiveTypes";
import { NexusColor3, NexusInstanceHandleOf, NexusPlayer, NexusUserType, NexusVector } from "./RobloxTypes";
import { Identity } from "./Utility";

export interface NetworkType<T, E = T> {
	readonly Encoding: NetworkEncoder<E>;
	readonly Flags: NetworkTypeFlags;
}

export const enum NetworkTypeFlags {
	None = 0,
	/** @internal */
	NoBufferEncoding = 1 << 0,
}

export namespace NetworkType {
	export type Any = NetworkType<any>;
	export type Unknown = NetworkType<unknown>;
	export type Defined = NetworkType<defined>;
	export type OfType<T, U = any> = NetworkType<T, U> | Serializable<T, U>;

	export type ToTypeArray<T> = { -readonly [P in keyof T]: OfType<T[P]> };

	export interface Serializable<TIn, TOut, TEnc = TOut> extends NetworkType<TIn, TEnc> {
		readonly Serializer: NetworkTypeSerialization<TIn, TOut>;
	}

	export interface ArrayOf<T> extends Serializable<In<T>[], Out<T>[]> {}
	export interface MapOf<K, V> extends Serializable<Map<In<K>, In<V>>, readonly [Out<K>, Out<V>][]> {}
	export interface SetOf<V> extends Serializable<Set<In<V>>, readonly Out<V>[]> {}
	export interface HashTable<T extends object> extends Serializable<
		InputInterface<MapNetworkTypeInterface<T>>,
		SerializedHashTable<T>
	> {}

	export type In<T> =
		T extends NetworkType.Serializable<infer A, infer _> ? A : T extends NetworkType<infer A> ? A : never;

	export type Out<T> =
		T extends NetworkType.Serializable<infer _, infer A> ? A : T extends NetworkType<infer _, infer A> ? A : never;

	export type InPropTypes<T> = Identity<{ [P in keyof T]: In<T[P]> }>;
	export type OutPropTypes<T> = Identity<{ [P in keyof T]: Out<T[P]> }>;

	// Primitive Declarations
	export const String = NexusString;
	export const Number = NexusSingle;
	export const Integer = NexusInt32;

	export const Int8 = NexusInt8;
	export const Int16 = NexusInt16;
	export const Int32 = NexusInt32;

	export const UInt32 = NexusUInt32;
	export const UInt16 = NexusUInt16;
	export const UInt8 = NexusUInt8;

	export const Float = NexusSingle;
	export const Double = NexusDouble;

	export const Boolean = NexusBool;

	// Type Declarations
	export const Player = NexusPlayer;
	export const User = NexusUserType;
	export const Color3 = NexusColor3;
	export const Vector3 = NexusVector;

	/**
	 * Defines instances (this does not use buffers)
	 */
	export const InstanceOf = NexusInstanceHandleOf;

	// Modifier type declarations
	/**
	 * Defines values that can be undefined]
	 *
	 * ```ts
	 * type Example = string | undefined;
	 * const Example = NexusType.Nullable(NexusType.String)
	 * ```
	 */
	export const Nullable = NexusNullable;

	/**
	 * Defines an array of objects
	 *
	 * ```ts
	 * type Example = Array<number>
	 * const Example = NexusType.Array(NexusType.Int32)
	 * ```
	 */
	export const Array = NexusArray;

	/**
	 * Defines a set of objects
	 *
	 * ```ts
	 * type Example = Set<string>
	 * const Example = NexusType.Set(NexusType.String)
	 * ```
	 */
	export const Set = NexusSet;

	/**
	 * Defines a map of a key type to a value type
	 *
	 * ```ts
	 * type Example = Map<string, number>;
	 * const Example = NexusType.Map(NexusType.String, NexusType.Int32)
	 * ```
	 */
	export const Map = NexusMap;

	/**
	 * Defines a fixed sized array (also known as a tuple in TypeScript)
	 *
	 * E.g.
	 * ```ts
	 * type Example = [string, number];
	 * ```
	 *
	 * Could be defined as
	 * ```ts
	 * const Example = NexusType.FixedArray(NexusType.String, NexusType.Int32)
	 * ```
	 */
	export const FixedArray = NexusFixedArray;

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
	export const HashTable = NexusHashTable;

	/**
	 * A list of literal values
	 *
	 * Sent over the network as the index of the given literal value
	 */
	export const Literal = NexusLiteral;

	/**
	 * A string enum - will use a hash key to determine the index of the value, and send that as an integer over the network
	 */
	export const StringEnum = NexusStringEnum;

	/**
	 * An int enum - essentially a type wrapper around int32
	 */
	export const IntEnum = NexusIntEnum;
}
