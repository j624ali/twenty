import { gql } from '@apollo/client';

export const GET_FRIENDSHIP_FAST_SEQUENCES = gql`
  query GetFriendshipFastSequences {
    friendshipFastSequences {
      id
      entityType
      currentValue
    }
  }
`;

