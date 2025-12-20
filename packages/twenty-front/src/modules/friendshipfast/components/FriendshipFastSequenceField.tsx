import styled from '@emotion/styled';
import { useState } from 'react';

import { SettingsTextInput } from '@/ui/input/components/SettingsTextInput';
import { IconCheck, IconPencil, IconX } from 'twenty-ui/display';
import { Button } from 'twenty-ui/input';
import { useUpdateFriendshipFastSequenceMutation } from '~/generated/graphql';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledFieldRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(4)};
`;

const StyledLabel = styled.div`
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  width: 140px;
  flex-shrink: 0;
`;

const StyledActionWrapper = styled.div`
  display: flex;
  align-items: stretch;

  & > button + button {
    border-left: none;
  }
`;

const StyledActionButton = styled(Button)`
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

type FriendshipFastSequenceFieldProps = {
  sequenceId: string;
  entityType: string;
  currentValue: number;
};

export const FriendshipFastSequenceField = ({
  sequenceId,
  entityType,
  currentValue,
}: FriendshipFastSequenceFieldProps) => {
  const [updateSequence] = useUpdateFriendshipFastSequenceMutation();

  const [draftValue, setDraftValue] = useState(currentValue.toString());
  const [isEditing, setIsEditing] = useState(false);

  const isValueChanged = draftValue !== currentValue.toString();
  const numValue = parseInt(draftValue, 10);
  const isValueValid = !isNaN(numValue) && numValue >= 0;

  const isSaveDisabled = !isEditing || !isValueChanged || !isValueValid;

  const handleStartEditing = () => {
    setDraftValue(currentValue.toString());
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setDraftValue(currentValue.toString());
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (isSaveDisabled) {
      return;
    }

    setIsEditing(false);
    await updateSequence({
      variables: {
        input: {
          entityType,
          currentValue: numValue,
        },
      },
    });
  };

  return (
    <StyledContainer>
      <StyledFieldRow>
        <StyledLabel>{entityType}</StyledLabel>
        <SettingsTextInput
          instanceId={`friendship-fast-sequence-${sequenceId}`}
          value={isEditing ? draftValue : currentValue.toString()}
          onChange={setDraftValue}
          disabled={!isEditing}
          fullWidth
          type="number"
          onInputEnter={handleSave}
          sizeVariant="md"
        />
        {isEditing ? (
          <StyledActionWrapper key="editing">
            <StyledActionButton
              Icon={IconCheck}
              variant="secondary"
              position="left"
              size="small"
              onClick={handleSave}
              disabled={isSaveDisabled}
              type="button"
            />
            <StyledActionButton
              Icon={IconX}
              variant="secondary"
              position="right"
              size="small"
              onClick={handleCancelEditing}
              type="button"
            />
          </StyledActionWrapper>
        ) : (
          <StyledActionWrapper key="view">
            <StyledActionButton
              Icon={IconPencil}
              variant="secondary"
              size="small"
              onClick={handleStartEditing}
              type="button"
            />
          </StyledActionWrapper>
        )}
      </StyledFieldRow>
    </StyledContainer>
  );
};

