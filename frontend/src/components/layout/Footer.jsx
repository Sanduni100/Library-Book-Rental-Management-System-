import { RENTAL_DAYS } from '../../constants/index.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        Athenaeum Library. Books are rented for {RENTAL_DAYS} days. Demo project: no payments are taken.
      </div>
    </footer>
  );
}
