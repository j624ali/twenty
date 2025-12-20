import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { useLingui } from '@lingui/react/macro';

import { FriendshipFastSequenceField } from '@/friendshipfast/components/FriendshipFastSequenceField';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SubMenuTopBarContainer } from '@/ui/layout/page/components/SubMenuTopBarContainer';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import { H2Title } from 'twenty-ui/display';
import { Section } from 'twenty-ui/layout';
import { useGetFriendshipFastSequencesQuery } from '~/generated/graphql';

const StyledFieldsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  margin-top: ${({ theme }) => theme.spacing(4)};
`;

export const SettingsFriendshipFast = () => {
  const { t } = useLingui();
  const theme = useTheme();
  const { data: sequencesData, loading: loadingSequences } =
    useGetFriendshipFastSequencesQuery();

  return (
    <SubMenuTopBarContainer
      title={t`Friendship Fast`}
      links={[
        {
          children: t`Workspace`,
          href: getSettingsPath(SettingsPath.Workspace),
        },
        { children: t`Friendship Fast` },
      ]}
    >
      <SettingsPageContainer>
        <Section>
          <H2Title
            title={t`Auto-Naming Sequences`}
            description={t`View and update the current sequence numbers for auto-naming.`}
          />
          {loadingSequences ? (
            <div style={{ marginTop: theme.spacing(4) }}>
              {t`Loading sequences...`}
            </div>
          ) : (
            <StyledFieldsContainer>
              {sequencesData?.friendshipFastSequences.map((sequence) => (
                <FriendshipFastSequenceField
                  key={sequence.id}
                  sequenceId={sequence.id}
                  entityType={sequence.entityType}
                  currentValue={sequence.currentValue}
                />
              ))}
              {sequencesData?.friendshipFastSequences.length === 0 && (
                <div>
                  {t`No sequences found. They will be created automatically when entities are named.`}
                </div>
              )}
            </StyledFieldsContainer>
          )}
        </Section>
      </SettingsPageContainer>
    </SubMenuTopBarContainer>
  );
};
