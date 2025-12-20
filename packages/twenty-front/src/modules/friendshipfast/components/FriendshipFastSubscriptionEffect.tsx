import { useParams } from 'react-router-dom';

import { useFindOneRecord } from '@/object-record/hooks/useFindOneRecord';
import { ListenRecordUpdatesEffect } from '@/subscription/components/ListenRecordUpdatesEffect';
import { isDefined } from 'twenty-shared/utils';

type FriendshipFastSubscriptionEffectProps = {
  objectNameSingular?: string;
  objectRecordId?: string;
};

export const FriendshipFastSubscriptionEffect = ({
  objectNameSingular: propsObjectNameSingular,
  objectRecordId: propsObjectRecordId,
}: FriendshipFastSubscriptionEffectProps) => {
  const parameters = useParams<{
    objectNameSingular: string;
    objectRecordId: string;
  }>();

  const objectNameSingular = propsObjectNameSingular ?? parameters.objectNameSingular;
  const objectRecordId = propsObjectRecordId ?? parameters.objectRecordId;

  if (!isDefined(objectNameSingular) || !isDefined(objectRecordId)) {
    return null;
  }

  // If we are on an Opportunity show page
  if (objectNameSingular === 'opportunity') {
    return (
      <ListenRecordUpdatesEffect
        objectNameSingular="opportunity"
        recordId={objectRecordId}
        listenedFields={['revenue', 'expensesTotal', 'profit', 'profitMargin']}
      />
    );
  }

  // If we are on an Invoice/Expense show page
  if (objectNameSingular === 'invoice' || objectNameSingular === 'expense') {
    return (
      <ParentOpportunityListener
        objectNameSingular={objectNameSingular}
        recordId={objectRecordId}
      />
    );
  }

  return null;
};

const ParentOpportunityListener = ({
  objectNameSingular,
  recordId,
}: {
  objectNameSingular: string;
  recordId: string;
}) => {
  const { record, loading } = useFindOneRecord({
    objectRecordId: recordId,
    objectNameSingular,
    recordGqlFields: { orderId: true },
  });

  if (loading || !isDefined(record) || !isDefined((record as any).orderId)) {
    return null;
  }

  return (
    <ListenRecordUpdatesEffect
      objectNameSingular="opportunity"
      recordId={(record as any).orderId}
      listenedFields={['revenue', 'expensesTotal', 'profit', 'profitMargin']}
    />
  );
};


