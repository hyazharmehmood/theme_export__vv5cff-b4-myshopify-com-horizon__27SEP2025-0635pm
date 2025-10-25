/**
 * Collection Zoen - Interactive functionality
 * Handles filter toggles, price sliders, grid controls, and form submissions
 */

class CollectionZoen {
  constructor() {
    this.init();
  }

  init() {
    this.setupFilterToggle();
    this.setupPriceSlider();
    this.setupGridControls();
    this.setupFilterTags();
    this.setupFormSubmission();
    this.setupSorting();
  }

  /**
   * Setup filter sidebar toggle
   */
  setupFilterToggle() {
    const toggleBtn = document.querySelector('[data-toggle-filters]');
    const sidebar = document.querySelector('[data-filters-sidebar]');
    const grid = document.querySelector('[data-product-grid]');

    if (!toggleBtn || !sidebar || !grid) return;

    let isHidden = false;
    const isMobile = window.innerWidth <= 768;

    toggleBtn.addEventListener('click', () => {
      isHidden = !isHidden;
      
      if (isHidden) {
        sidebar.classList.add('hidden');
        if (!isMobile) {
          grid.style.marginLeft = '0';
        }
        toggleBtn.querySelector('.collection-zoen-toggle__text').textContent = 'SHOW FILTERS';
      } else {
        sidebar.classList.remove('hidden');
        if (!isMobile) {
          grid.style.marginLeft = '';
        }
        toggleBtn.querySelector('.collection-zoen-toggle__text').textContent = 'HIDE FILTERS';
      }
    });

    // Handle mobile overlay click
    if (isMobile) {
      sidebar.addEventListener('click', (e) => {
        if (e.target === sidebar) {
          sidebar.classList.add('hidden');
          toggleBtn.querySelector('.collection-zoen-toggle__text').textContent = 'SHOW FILTERS';
          isHidden = true;
        }
      });
    }

    // Handle window resize
    window.addEventListener('resize', () => {
      const newIsMobile = window.innerWidth <= 768;
      if (newIsMobile !== isMobile) {
        // Reset on breakpoint change
        sidebar.classList.remove('hidden');
        grid.style.marginLeft = '';
        toggleBtn.querySelector('.collection-zoen-toggle__text').textContent = 'HIDE FILTERS';
        isHidden = false;
      }
    });
  }

  /**
   * Setup price range slider
   */
  setupPriceSlider() {
    const minSlider = document.querySelector('[data-price-min]');
    const maxSlider = document.querySelector('[data-price-max]');
    const minInput = document.querySelector('[data-price-input-min]');
    const maxInput = document.querySelector('[data-price-input-max]');
    const range = document.querySelector('.collection-zoen-price-slider__range');

    if (!minSlider || !maxSlider || !minInput || !maxInput || !range) return;

    const updateRange = () => {
      const min = parseInt(minSlider.value);
      const max = parseInt(maxSlider.value);
      const minPercent = (min / parseInt(minSlider.max)) * 100;
      const maxPercent = (max / parseInt(maxSlider.max)) * 100;

      range.style.left = minPercent + '%';
      range.style.width = (maxPercent - minPercent) + '%';
    };

    const updateInputs = () => {
      minInput.value = minSlider.value;
      maxInput.value = maxSlider.value;
    };

    const updateSliders = () => {
      const min = parseInt(minInput.value);
      const max = parseInt(maxInput.value);
      const maxValue = parseInt(minSlider.max);

      if (min > max) {
        minInput.value = max;
        minSlider.value = max;
      }
      if (max < min) {
        maxInput.value = min;
        maxSlider.value = min;
      }
      if (min > maxValue) {
        minInput.value = maxValue;
        minSlider.value = maxValue;
      }
      if (max > maxValue) {
        maxInput.value = maxValue;
        maxSlider.value = maxValue;
      }

      minSlider.value = Math.min(min, max);
      maxSlider.value = Math.max(min, max);
      updateRange();
    };

    minSlider.addEventListener('input', () => {
      updateInputs();
      updateRange();
    });

    maxSlider.addEventListener('input', () => {
      updateInputs();
      updateRange();
    });

    minInput.addEventListener('input', updateSliders);
    maxInput.addEventListener('input', updateSliders);

    // Initialize
    updateInputs();
    updateRange();
  }

  /**
   * Setup grid view controls
   */
  setupGridControls() {
    const gridBtns = document.querySelectorAll('[data-grid-view]');
    const productsContainer = document.querySelector('[data-products-container]');

    if (!gridBtns.length || !productsContainer) return;

    gridBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        gridBtns.forEach(b => b.classList.remove('collection-zoen-grid-btn--active'));
        
        // Add active class to clicked button
        btn.classList.add('collection-zoen-grid-btn--active');
        
        // Update grid view
        const view = btn.dataset.gridView;
        productsContainer.setAttribute('data-grid-view', view);
        
        // Store preference
        sessionStorage.setItem('collection-zoen-grid-view', view);
      });
    });

    // Restore saved preference
    const savedView = sessionStorage.getItem('collection-zoen-grid-view');
    if (savedView) {
      const savedBtn = document.querySelector(`[data-grid-view="${savedView}"]`);
      if (savedBtn) {
        savedBtn.click();
      }
    }
  }

  /**
   * Setup active filter tags
   */
  setupFilterTags() {
    const removeButtons = document.querySelectorAll('[data-remove-filter]');
    const clearAllBtn = document.querySelector('[data-clear-all-filters]');

    // Remove individual filters
    removeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.removeFilter(btn.dataset.removeFilter, btn.dataset.removeValue);
      });
    });

    // Clear all filters
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.clearAllFilters();
      });
    }
  }

  /**
   * Remove a specific filter
   */
  removeFilter(filterName, filterValue) {
    const form = document.querySelector('.collection-zoen-facets-form__form');
    if (!form) return;

    // Remove the filter input
    const inputs = form.querySelectorAll(`[name="${filterName}"]`);
    inputs.forEach(input => {
      if (!filterValue || input.value === filterValue) {
        if (input.type === 'checkbox' || input.type === 'radio') {
          input.checked = false;
        } else {
          input.value = '';
        }
      }
    });

    // Submit form
    this.submitForm(form);
  }

  /**
   * Clear all filters
   */
  clearAllFilters() {
    const form = document.querySelector('.collection-zoen-facets-form__form');
    if (!form) return;

    // Clear all filter inputs
    const inputs = form.querySelectorAll('input[name*="filter"], select[name*="filter"]');
    inputs.forEach(input => {
      if (input.type === 'checkbox' || input.type === 'radio') {
        input.checked = false;
      } else {
        input.value = '';
      }
    });

    // Submit form
    this.submitForm(form);
  }

  /**
   * Setup form submission
   */
  setupFormSubmission() {
    const form = document.querySelector('.collection-zoen-facets-form__form');
    if (!form) return;

    // Handle filter changes
    const filterInputs = form.querySelectorAll('input[data-filter-option], input[data-price-min], input[data-price-max]');
    filterInputs.forEach(input => {
      input.addEventListener('change', () => {
        this.submitForm(form);
      });
    });
  }

  /**
   * Setup sorting
   */
  setupSorting() {
    const sortSelect = document.querySelector('[data-sort-select]');
    if (!sortSelect) return;

    sortSelect.addEventListener('change', () => {
      const form = document.querySelector('.collection-zoen-facets-form__form');
      if (!form) return;

      // Update sort input
      let sortInput = form.querySelector('input[name="sort_by"]');
      if (!sortInput) {
        sortInput = document.createElement('input');
        sortInput.type = 'hidden';
        sortInput.name = 'sort_by';
        form.appendChild(sortInput);
      }
      sortInput.value = sortSelect.value;

      this.submitForm(form);
    });
  }

  /**
   * Submit the form and update the page
   */
  submitForm(form) {
    const formData = new FormData(form);
    const url = new URL(window.location);
    
    // Show loading state
    const productsContainer = document.querySelector('[data-products-container]');
    if (productsContainer) {
      productsContainer.classList.add('loading');
    }
    
    // Clear existing filter parameters
    const paramsToRemove = [];
    for (const [key] of url.searchParams) {
      if (key.startsWith('filter.') || key === 'sort_by') {
        paramsToRemove.push(key);
      }
    }
    paramsToRemove.forEach(param => url.searchParams.delete(param));

    // Add new parameters
    for (const [key, value] of formData) {
      if (value && value.trim() !== '') {
        url.searchParams.set(key, value);
      }
    }

    // Navigate to new URL
    window.location.href = url.toString();
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new CollectionZoen();
});

// Export for potential external use
window.CollectionZoen = CollectionZoen;
