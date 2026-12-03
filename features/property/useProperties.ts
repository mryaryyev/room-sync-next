import { useQuery } from '@apollo/client/react';
import { graphql } from '@/graphql/generated';

const Properties = graphql(`
  query Properties {
    properties {
      id
      name
      timezone
    }
  }
`);

export function useProperties() {
  return useQuery(Properties);
}
