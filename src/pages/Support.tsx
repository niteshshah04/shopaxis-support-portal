import React, { useState } from 'react';
import {
  Stack,
  Text,
  TextField,
  PrimaryButton,
  DefaultButton,
  MessageBar,
  MessageBarType,
  Spinner,
  SpinnerSize,
  Separator,
  DatePicker,
  DayOfWeek,
  Icon,
} from '@fluentui/react';
import {
  validateIdentity,
  getOrderStatus,
  initiateReturn,
  rescheduleDelivery,
  getRefundStatus,
  ApiResult,
} from '../services/shopAxisApi';
import ChatPanel from '../components/ChatPanel';

interface ServiceOption {
  key: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const services: ServiceOption[] = [
  { key: '1', title: 'Order Status', description: 'Check the current status of your order', icon: 'Package', color: '#0078d4' },
  { key: '2', title: 'Return Initiation', description: 'Start a return for a delivered order', icon: 'RevToggleKey', color: '#e8590c' },
  { key: '3', title: 'Delivery Rescheduling', description: 'Reschedule your delivery date', icon: 'Calendar', color: '#2b8a3e' },
  { key: '4', title: 'Refund Status', description: 'Track your refund progress', icon: 'Money', color: '#7048e8' },
];

const Support: React.FC = () => {
  const [serviceChoice, setServiceChoice] = useState<string>('');
  const [idValue, setIdValue] = useState('');
  const [email, setEmail] = useState('');
  const [newDate, setNewDate] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ApiResult | null>(null);
  const [validated, setValidated] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const isReturnService = serviceChoice === '4';
  const idLabel = isReturnService ? 'Return ID (e.g. RET-9001)' : 'Order ID (e.g. ORD-0001)';
  const selectedService = services.find(s => s.key === serviceChoice);

  const handleReset = () => {
    setResult(null);
    setError('');
    setValidated(false);
    setIdValue('');
    setEmail('');
    setNewDate(undefined);
  };

  const handleBack = () => {
    handleReset();
    setServiceChoice('');
  };

  const handleValidateAndExecute = async () => {
    if (!idValue.trim() || !email.trim()) {
      setError('Both ID and Email are mandatory fields.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const validation = await validateIdentity(
        idValue.trim(),
        email.trim(),
        isReturnService ? 'return' : 'order'
      );

      if (!validation.valid) {
        setError(validation.message || 'Validation failed.');
        setLoading(false);
        return;
      }

      setValidated(true);

      let serviceResult: ApiResult;

      switch (serviceChoice) {
        case '1':
          serviceResult = await getOrderStatus(idValue.trim(), email.trim());
          break;
        case '2':
          serviceResult = await initiateReturn(idValue.trim(), email.trim());
          break;
        case '3':
          if (!newDate) {
            setError('Please select a new delivery date.');
            setLoading(false);
            return;
          }
          const dateStr = newDate.toISOString().split('T')[0];
          serviceResult = await rescheduleDelivery(idValue.trim(), email.trim(), dateStr);
          break;
        case '4':
          serviceResult = await getRefundStatus(idValue.trim(), email.trim());
          break;
        default:
          serviceResult = { success: false, message: 'Invalid service selection.' };
      }

      setResult(serviceResult);
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <Text variant="xxLarge" styles={{ root: { fontWeight: 700, color: '#1a1a2e' } }}>
          How can we help you today?
        </Text>
        <Text variant="medium" block styles={{ root: { color: '#666', marginTop: 8 } }}>
          Select a service below or chat with our AI assistant for personalized help.
        </Text>
      </div>

      {/* Service Cards */}
      {!serviceChoice && (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 20,
            marginBottom: 32,
          }}>
            {services.map((svc) => (
              <div
                key={svc.key}
                onClick={() => setServiceChoice(svc.key)}
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  padding: 24,
                  cursor: 'pointer',
                  border: '1px solid #e8e8e8',
                  transition: 'all 0.2s ease',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
                  e.currentTarget.style.borderColor = svc.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  e.currentTarget.style.borderColor = '#e8e8e8';
                }}
              >
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  backgroundColor: `${svc.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}>
                  <Icon iconName={svc.icon} styles={{ root: { fontSize: 24, color: svc.color } }} />
                </div>
                <Text variant="mediumPlus" styles={{ root: { fontWeight: 600, display: 'block', marginBottom: 6 } }}>
                  {svc.title}
                </Text>
                <Text variant="small" styles={{ root: { color: '#888' } }}>
                  {svc.description}
                </Text>
              </div>
            ))}
          </div>

          {/* Chat Toggle */}
          <div style={{ textAlign: 'center' }}>
            <DefaultButton
              text={showChat ? 'Hide AI Chat' : 'Chat with AI Assistant'}
              onClick={() => setShowChat(!showChat)}
              iconProps={{ iconName: 'ChatBot' }}
              styles={{
                root: { borderRadius: 8, height: 44, padding: '0 24px' },
              }}
            />
          </div>
        </>
      )}

      {/* Service Form */}
      {serviceChoice && (
        <div style={{
          background: '#fff',
          borderRadius: 12,
          padding: 32,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          border: `2px solid ${selectedService?.color || '#0078d4'}`,
        }}>
          {/* Form Header */}
          <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 12 }} styles={{ root: { marginBottom: 24 } }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: `${selectedService?.color}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Icon iconName={selectedService?.icon} styles={{ root: { fontSize: 18, color: selectedService?.color } }} />
            </div>
            <div>
              <Text variant="large" styles={{ root: { fontWeight: 600 } }}>
                {selectedService?.title}
              </Text>
              <Text variant="small" block styles={{ root: { color: '#888' } }}>
                {selectedService?.description}
              </Text>
            </div>
          </Stack>

          <Separator />

          {/* Form Fields */}
          <Stack tokens={{ childrenGap: 16 }} styles={{ root: { marginTop: 20 } }}>
            <TextField
              label={idLabel}
              value={idValue}
              onChange={(_, v) => setIdValue(v || '')}
              required
              disabled={loading}
              styles={{ root: { maxWidth: 400 } }}
              placeholder={isReturnService ? 'RET-9001' : 'ORD-0001'}
            />
            <TextField
              label="Email Address"
              type="email"
              value={email}
              onChange={(_, v) => setEmail(v || '')}
              required
              disabled={loading}
              styles={{ root: { maxWidth: 400 } }}
              placeholder="you@shopaxis.com"
            />
            {serviceChoice === '3' && (
              <DatePicker
                label="New Delivery Date"
                firstDayOfWeek={DayOfWeek.Monday}
                placeholder="Select a date..."
                value={newDate}
                onSelectDate={(date) => setNewDate(date || undefined)}
                minDate={new Date(Date.now() + 86400000)}
                disabled={loading}
                styles={{ root: { maxWidth: 400 } }}
              />
            )}
          </Stack>

          {/* Buttons */}
          <Stack horizontal tokens={{ childrenGap: 12 }} styles={{ root: { marginTop: 24 } }}>
            <PrimaryButton
              text={loading ? 'Processing...' : 'Submit'}
              onClick={handleValidateAndExecute}
              disabled={loading}
              styles={{ root: { borderRadius: 6, height: 40, minWidth: 120 } }}
            />
            <DefaultButton
              text="Back to Services"
              onClick={handleBack}
              disabled={loading}
              iconProps={{ iconName: 'Back' }}
              styles={{ root: { borderRadius: 6, height: 40 } }}
            />
          </Stack>

          {loading && (
            <div style={{ marginTop: 20 }}>
              <Spinner size={SpinnerSize.medium} label="Processing your request..." />
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ marginTop: 20 }}>
              <MessageBar messageBarType={MessageBarType.error} onDismiss={() => setError('')}>
                {error}
              </MessageBar>
            </div>
          )}

          {/* Success Result */}
          {result && (
            <div style={{ marginTop: 20 }}>
              <MessageBar messageBarType={result.success ? MessageBarType.success : MessageBarType.warning}>
                <Stack tokens={{ childrenGap: 4 }}>
                  {result.message && <Text styles={{ root: { fontWeight: 600 } }}>{result.message}</Text>}
                  {result.data &&
                    Object.entries(result.data).map(([key, value]) => (
                      <Text key={key} variant="small">
                        <strong>{formatLabel(key)}:</strong> {String(value ?? '—')}
                      </Text>
                    ))}
                </Stack>
              </MessageBar>
            </div>
          )}

          {validated && !result?.success && !error && (
            <div style={{ marginTop: 20 }}>
              <MessageBar messageBarType={MessageBarType.info}>
                ✅ Identity verified successfully.
              </MessageBar>
            </div>
          )}
        </div>
      )}

      {/* AI Chat Panel */}
      {showChat && (
        <div style={{
          background: '#fff',
          borderRadius: 12,
          padding: 24,
          marginTop: 24,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        }}>
          <ChatPanel />
        </div>
      )}
    </div>
  );
};

function formatLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

export default Support;
