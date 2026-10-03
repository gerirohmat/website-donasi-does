import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { Button } from '../ui/button';

export default function RevisionApproval({ entityType, entityId, payload }: { entityType: string, entityId: string, payload: any }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    const { error } = await supabase.from('content_revisions').insert({
      entity_type: entityType,
      entity_id: entityId,
      proposed_payload: payload,
      status: 'pending'
    });
    setLoading(false);
    if (!error) alert('Revisi diajukan');
  };

  return <Button onClick={handleSubmit} disabled={loading}>Ajukan Revisi</Button>;
}
