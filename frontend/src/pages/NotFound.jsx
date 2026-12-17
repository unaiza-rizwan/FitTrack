import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Empty } from '../components/ui';

export default function NotFound() {
  return <div className="page"><section className="card"><Empty icon={Compass} title="Page not found" action={<Link to="/" className="btn sm">Back to dashboard</Link>}>The page you are looking for does not exist or was moved.</Empty></section></div>;
}
