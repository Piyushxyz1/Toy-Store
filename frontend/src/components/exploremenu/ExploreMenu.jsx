import React from 'react';
import './exploremenu.css';
import { menu_list } from '../../assets/assets';

const ExploreMenu = ({ category, setCategory }) => {
  return (
    <section className="explore-menu" id="explore-menu" aria-labelledby="explore-menu-heading">
      <div className="explore-menu-header">
        <span className="explore-menu-badge">Our Collection</span>
        <h2 id="explore-menu-heading">
          Explore Our <span className="highlight">Premium</span> Menu
        </h2>
        <p className="explore-menu-text">
          Discover handpicked toys designed to spark creativity and joy in every child
        </p>
      </div>

      <div className="explore-menu-list" role="tablist" aria-label="Toy categories">
        {menu_list.map((item, index) => {
          const isActive = category === item.menu_name;
          const itemKey = item.id ?? item.menu_name ?? index;

          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`explore-menu-item ${isActive ? 'active' : ''}`}
              key={itemKey}
              onClick={() => setCategory(isActive ? 'all' : item.menu_name)}
            >
              <span className="menu-item-image-wrapper">
                <span className="menu-item-image-inner">
                  <img
                    src={item.menu_image}
                    alt={item.menu_name}
                    className="menu-item-image"
                  />
                </span>
                {isActive && (
                  <span className="active-indicator" aria-hidden="true">
                    ✓
                  </span>
                )}
              </span>

              <span className="menu-item-name">{item.menu_name}</span>
              <span className="menu-item-underline" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ExploreMenu;