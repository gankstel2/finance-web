import { NavLink } from 'react-router-dom';
import Icon from './Icon';

export default function BottomNav() {
  return (
    <nav className="nav">
      <NavLink to="/" end>
        {({ isActive }) => <Icon name="home" className={isActive ? 'active' : ''} />}
      </NavLink>
      <NavLink to="/transactions">
        {({ isActive }) => <Icon name="list" className={isActive ? 'active' : ''} />}
      </NavLink>
      <NavLink to="/add" className="fab" aria-label="เพิ่มรายการ">
        <Icon name="plus" size={26} />
      </NavLink>
      <NavLink to="/installments">
        {({ isActive }) => <Icon name="card" className={isActive ? 'active' : ''} />}
      </NavLink>
      <NavLink to="/subscriptions">
        {({ isActive }) => <Icon name="repeat" className={isActive ? 'active' : ''} />}
      </NavLink>
    </nav>
  );
}
