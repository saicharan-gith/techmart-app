import { Spinner } from '@fluentui/react-components';

export default function LoadingState({ label = 'Loading data…' }) {
  return <div className="loading-state"><Spinner label={label} /></div>;
}
