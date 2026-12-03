/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query ChannelHealth {\n    channelHealth {\n      code\n      mode\n      ok\n      lastEventAt\n      lastDeliveredAt\n      lastProbeOkAt\n      missingBookings\n      alerts {\n        kind\n        detail\n        openedAt\n      }\n    }\n  }\n": typeof types.ChannelHealthDocument,
    "\n  query Conflicts($propertyId: ID!, $open: Boolean, $limit: Int) {\n    conflicts(propertyId: $propertyId, open: $open, limit: $limit) {\n      id\n      booking {\n        channel\n        externalId\n      }\n      roomType\n      product\n      start\n      end\n      reason\n      detectedAt\n      resolvedAt\n      resolution\n    }\n  }\n": typeof types.ConflictsDocument,
    "\n  subscription InventoryChanged($propertyId: ID!) {\n    inventoryChanged(propertyId: $propertyId) {\n      propertyId\n      changedAt\n    }\n  }\n": typeof types.InventoryChangedDocument,
    "\n  query Properties {\n    properties {\n      id\n      name\n      timezone\n    }\n  }\n": typeof types.PropertiesDocument,
    "\n  query Rooms($propertyId: ID!) {\n    rooms(propertyId: $propertyId) {\n      roomId\n      number\n      roomType\n      status\n      until\n      booking {\n        channel\n        externalId\n      }\n      nextStartAt\n    }\n  }\n": typeof types.RoomsDocument,
    "\n  query Timeline($propertyId: ID!, $from: DateTime!, $to: DateTime!) {\n    timeline(propertyId: $propertyId, from: $from, to: $to) {\n      roomId\n      number\n      roomType\n      segments {\n        kind\n        start\n        end\n        occupiedEnd\n        booking {\n          channel\n          externalId\n        }\n        upgraded\n      }\n    }\n  }\n": typeof types.TimelineDocument,
};
const documents: Documents = {
    "\n  query ChannelHealth {\n    channelHealth {\n      code\n      mode\n      ok\n      lastEventAt\n      lastDeliveredAt\n      lastProbeOkAt\n      missingBookings\n      alerts {\n        kind\n        detail\n        openedAt\n      }\n    }\n  }\n": types.ChannelHealthDocument,
    "\n  query Conflicts($propertyId: ID!, $open: Boolean, $limit: Int) {\n    conflicts(propertyId: $propertyId, open: $open, limit: $limit) {\n      id\n      booking {\n        channel\n        externalId\n      }\n      roomType\n      product\n      start\n      end\n      reason\n      detectedAt\n      resolvedAt\n      resolution\n    }\n  }\n": types.ConflictsDocument,
    "\n  subscription InventoryChanged($propertyId: ID!) {\n    inventoryChanged(propertyId: $propertyId) {\n      propertyId\n      changedAt\n    }\n  }\n": types.InventoryChangedDocument,
    "\n  query Properties {\n    properties {\n      id\n      name\n      timezone\n    }\n  }\n": types.PropertiesDocument,
    "\n  query Rooms($propertyId: ID!) {\n    rooms(propertyId: $propertyId) {\n      roomId\n      number\n      roomType\n      status\n      until\n      booking {\n        channel\n        externalId\n      }\n      nextStartAt\n    }\n  }\n": types.RoomsDocument,
    "\n  query Timeline($propertyId: ID!, $from: DateTime!, $to: DateTime!) {\n    timeline(propertyId: $propertyId, from: $from, to: $to) {\n      roomId\n      number\n      roomType\n      segments {\n        kind\n        start\n        end\n        occupiedEnd\n        booking {\n          channel\n          externalId\n        }\n        upgraded\n      }\n    }\n  }\n": types.TimelineDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ChannelHealth {\n    channelHealth {\n      code\n      mode\n      ok\n      lastEventAt\n      lastDeliveredAt\n      lastProbeOkAt\n      missingBookings\n      alerts {\n        kind\n        detail\n        openedAt\n      }\n    }\n  }\n"): (typeof documents)["\n  query ChannelHealth {\n    channelHealth {\n      code\n      mode\n      ok\n      lastEventAt\n      lastDeliveredAt\n      lastProbeOkAt\n      missingBookings\n      alerts {\n        kind\n        detail\n        openedAt\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Conflicts($propertyId: ID!, $open: Boolean, $limit: Int) {\n    conflicts(propertyId: $propertyId, open: $open, limit: $limit) {\n      id\n      booking {\n        channel\n        externalId\n      }\n      roomType\n      product\n      start\n      end\n      reason\n      detectedAt\n      resolvedAt\n      resolution\n    }\n  }\n"): (typeof documents)["\n  query Conflicts($propertyId: ID!, $open: Boolean, $limit: Int) {\n    conflicts(propertyId: $propertyId, open: $open, limit: $limit) {\n      id\n      booking {\n        channel\n        externalId\n      }\n      roomType\n      product\n      start\n      end\n      reason\n      detectedAt\n      resolvedAt\n      resolution\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription InventoryChanged($propertyId: ID!) {\n    inventoryChanged(propertyId: $propertyId) {\n      propertyId\n      changedAt\n    }\n  }\n"): (typeof documents)["\n  subscription InventoryChanged($propertyId: ID!) {\n    inventoryChanged(propertyId: $propertyId) {\n      propertyId\n      changedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Properties {\n    properties {\n      id\n      name\n      timezone\n    }\n  }\n"): (typeof documents)["\n  query Properties {\n    properties {\n      id\n      name\n      timezone\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Rooms($propertyId: ID!) {\n    rooms(propertyId: $propertyId) {\n      roomId\n      number\n      roomType\n      status\n      until\n      booking {\n        channel\n        externalId\n      }\n      nextStartAt\n    }\n  }\n"): (typeof documents)["\n  query Rooms($propertyId: ID!) {\n    rooms(propertyId: $propertyId) {\n      roomId\n      number\n      roomType\n      status\n      until\n      booking {\n        channel\n        externalId\n      }\n      nextStartAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Timeline($propertyId: ID!, $from: DateTime!, $to: DateTime!) {\n    timeline(propertyId: $propertyId, from: $from, to: $to) {\n      roomId\n      number\n      roomType\n      segments {\n        kind\n        start\n        end\n        occupiedEnd\n        booking {\n          channel\n          externalId\n        }\n        upgraded\n      }\n    }\n  }\n"): (typeof documents)["\n  query Timeline($propertyId: ID!, $from: DateTime!, $to: DateTime!) {\n    timeline(propertyId: $propertyId, from: $from, to: $to) {\n      roomId\n      number\n      roomType\n      segments {\n        kind\n        start\n        end\n        occupiedEnd\n        booking {\n          channel\n          externalId\n        }\n        upgraded\n      }\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;