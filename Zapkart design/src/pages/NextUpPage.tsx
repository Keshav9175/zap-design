import { Link } from 'react-router';
import { Art, ButtonLink, EmptyState } from '@/zapkart';

/** Stands in for screens that come after the Home review. */
export function NextUpPage() {
  return (
    <div className="mn-container py-16">
      <EmptyState
        art={<Art name="coming-soon" />}
        title="This screen comes next"
        text="Category, product and search pages get designed once the home page is approved."
        actions={<ButtonLink as={Link} to="/" variant="primary" size="lg">Back to home</ButtonLink>}
      />
    </div>
  );
}
