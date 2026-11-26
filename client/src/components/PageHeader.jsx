import { Button } from '@fluentui/react-components';
import { Add24Regular } from '@fluentui/react-icons';

export default function PageHeader({ title, description, onAdd, addLabel }) {
  return (
    <div className="page-header">
      <div>
        <div className="eyebrow">OVERVIEW</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {onAdd && <Button appearance="primary" icon={<Add24Regular />} onClick={onAdd}>{addLabel || `Add ${title.slice(0, -1)}`}</Button>}
    </div>
  );
}
