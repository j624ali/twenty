import { gql } from '@apollo/client';

export const UPDATE_FRIENDSHIP_FAST_SEQUENCE = gql`
  mutation UpdateFriendshipFastSequence($input: UpdateFriendshipFastSequenceInput!) {
    updateFriendshipFastSequence(input: $input) {
      id
      entityType
      currentValue
    }
  }
`;

