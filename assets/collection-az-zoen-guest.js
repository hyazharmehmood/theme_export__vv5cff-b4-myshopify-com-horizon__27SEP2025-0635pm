/**
 * Collection AZ Zoen Guest JavaScript
 * Handles filter toggle, grid view changes, and interactive functionality
 * Based on Zoenvoorgust design with prominent filter tags at the top
 */

class CollectionAZZoenGuest {
  constructor() {
    this.filtersVisible = true;
    this.currentGridSize = 3;
    this.init();
  }

  init() {
    this.bindEvents();
    this.initializeGrid();
    this.initializeFilters();
    this.handleUrlParams();
  }

  bindEvents() {
    // Filter toggle button
    const filterToggle = document.querySelector('.collection-filters-toggle');
    if (filterToggle) {
      filterToggle.addEventListener('click', () => this.toggleFilters());
    }

    // Grid view buttons
    const gridButtons = document.querySelectorAll('.collection-grid-btn');
    gridButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const gridSize = parseInt(e.currentTarget.dataset.grid);
        this.setGridSize(gridSize);
      });
    });

    // Sort dropdown
    const sortSelect = document.querySelector('.collection-sort__select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.handleSortChange(e.target.value);
      });
    }

    // Filter form submissions
    const filterForm = document.querySelector('.collection-filters-form');
    if (filterForm) {
      filterForm.addEventListener('submit', (e) => {
        this.handleFilterSubmit(e);
      });
    }

    // Price range inputs
    const priceInputs = document.querySelectorAll('.collection-filter-price__input');
    priceInputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.handlePriceFilterChange();
      });
    });

    // Checkbox filters
    const filterCheckboxes = document.querySelectorAll('.collection-filter-option input[type="checkbox"]');
    filterCheckboxes.forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        this.handleFilterChange();
      });
    });

    // Clear filters button
    const clearFiltersBtn = document.querySelector('.collection-clear-filters');
    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', () => {
        this.clearAllFilters();
      });
    }

    // Filter tag removal
    const filterTags = document.querySelectorAll('.collection-filter-tag');
    filterTags.forEach(tag => {
      tag.addEventListener('click', () => {
        this.removeFilterTag(tag);
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardNavigation(e);
    });

    // Window resize
    window.addEventListener('resize', () => {
      this.handleResize();
    });
  }

  toggleFilters() {
    const filters = document.querySelector('.collection-filters');
    const toggleButton = document.querySelector('.collection-filters-toggle');
    const toggleText = document.querySelector('.collection-filters-toggle__text');
    const products = document.querySelector('.collection-products');

    if (!filters || !toggleButton || !toggleText) return;

    this.filtersVisible = !this.filtersVisible;

    if (this.filtersVisible) {
      filters.classList.remove('hidden');
      toggleText.textContent = 'Hide Filters';
      products.style.marginLeft = '0';
    } else {
      filters.classList.add('hidden');
      toggleText.textContent = 'Show Filters';
      products.style.marginLeft = '0';
    }

    // Update button state
    toggleButton.setAttribute('aria-expanded', this.filtersVisible);
    
    // Store preference in localStorage
    localStorage.setItem('collection-az-zoen-guest-filters-visible', this.filtersVisible);
  }

  setGridSize(size) {
    const grid = document.querySelector('.collection-products-grid');
    const buttons = document.querySelectorAll('.collection-grid-btn');

    if (!grid) return;

    // Remove active class from all buttons
    buttons.forEach(btn => btn.classList.remove('active'));

    // Add active class to clicked button
    const activeButton = document.querySelector(`[data-grid="${size}"]`);
    if (activeButton) {
      activeButton.classList.add('active');
    }

    // Update grid classes
    grid.className = 'collection-products-grid';
    grid.classList.add(`grid-${size}`);

    this.currentGridSize = size;

    // Store preference in localStorage
    localStorage.setItem('collection-az-zoen-guest-grid-size', size);

    // Trigger resize event to recalculate layout
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  handleSortChange(sortValue) {
    const url = new URL(window.location);
    url.searchParams.set('sort_by', sortValue);
    window.location.href = url.toString();
  }

  handleFilterSubmit(e) {
    // Add loading state
    this.addLoadingState();
    
    // Let the form submit naturally
    // The loading state will be removed when the page reloads
  }

  handleFilterChange() {
    // Debounce filter changes to avoid too many requests
    clearTimeout(this.filterTimeout);
    this.filterTimeout = setTimeout(() => {
      this.submitFilters();
    }, 300);
  }

  handlePriceFilterChange() {
    // Submit price filters immediately
    this.submitFilters();
  }

  submitFilters() {
    const form = document.querySelector('.collection-filters-form');
    if (form) {
      this.addLoadingState();
      form.submit();
    }
  }

  clearAllFilters() {
    const form = document.querySelector('.collection-filters-form');
    if (!form) return;

    // Clear all checkboxes
    const checkboxes = form.querySelectorAll('input[type="checkbox"]:checked');
    checkboxes.forEach(checkbox => {
      checkbox.checked = false;
    });

    // Clear all number inputs
    const numberInputs = form.querySelectorAll('input[type="number"]');
    numberInputs.forEach(input => {
      input.value = '';
    });

    // Submit the form
    this.addLoadingState();
    form.submit();
  }

  removeFilterTag(tag) {
    const filterLabel = tag.textContent.split(':')[0].trim();
    const value = tag.textContent.split(':')[1].trim();
    
    // Find and uncheck the corresponding filter
    const form = document.querySelector('.collection-filters-form');
    if (!form) return;

    // Try to find the checkbox by looking for the value in the form
    const inputs = form.querySelectorAll('input[type="checkbox"]');
    inputs.forEach(input => {
      if (input.value === value || input.value.includes(value)) {
        input.checked = false;
        this.submitFilters();
      }
    });
  }

  addLoadingState() {
    const container = document.querySelector('.collection-az-zoen-guest');
    if (container) {
      container.classList.add('collection-loading');
    }
  }

  removeLoadingState() {
    const container = document.querySelector('.collection-az-zoen-guest');
    if (container) {
      container.classList.remove('collection-loading');
    }
  }

  initializeGrid() {
    // Restore grid size from localStorage
    const savedGridSize = localStorage.getItem('collection-az-zoen-guest-grid-size');
    if (savedGridSize) {
      this.setGridSize(parseInt(savedGridSize));
    }
  }

  initializeFilters() {
    // Restore filter visibility from localStorage
    const filtersVisible = localStorage.getItem('collection-az-zoen-guest-filters-visible');
    if (filtersVisible === 'false') {
      this.toggleFilters();
    }
  }

  handleKeyboardNavigation(e) {
    // ESC key to close filters on mobile
    if (e.key === 'Escape') {
      const filters = document.querySelector('.collection-filters');
      if (filters && filters.classList.contains('show')) {
        filters.classList.remove('show');
      }
    }
  }

  handleResize() {
    // Adjust grid on resize
    const width = window.innerWidth;
    
    if (width < 768) {
      // Mobile: force single column
      const grid = document.querySelector('.collection-products-grid');
      if (grid) {
        grid.style.gridTemplateColumns = '1fr';
      }
    } else if (width < 1024) {
      // Tablet: max 2 columns
      const grid = document.querySelector('.collection-products-grid');
      if (grid && this.currentGridSize > 2) {
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
      }
    } else {
      // Desktop: use selected grid size
      const grid = document.querySelector('.collection-products-grid');
      if (grid) {
        grid.style.gridTemplateColumns = '';
        this.setGridSize(this.currentGridSize);
      }
    }
  }

  // Utility method to update filter counts
  updateFilterCounts() {
    const filterGroups = document.querySelectorAll('.collection-filter-group');
    filterGroups.forEach(group => {
      const activeFilters = group.querySelectorAll('input[type="checkbox"]:checked');
      const countElement = group.querySelector('.collection-filter-group__count');
      
      if (countElement) {
        if (activeFilters.length > 0) {
          countElement.textContent = `(${activeFilters.length})`;
          countElement.style.display = 'inline';
        } else {
          countElement.style.display = 'none';
        }
      }
    });
  }

  // Method to handle URL parameters
  handleUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Handle sort parameter
    const sortBy = urlParams.get('sort_by');
    if (sortBy) {
      const sortSelect = document.querySelector('.collection-sort__select');
      if (sortSelect) {
        sortSelect.value = sortBy;
      }
    }
  }

  // Method to animate filter tags
  animateFilterTags() {
    const filterTags = document.querySelectorAll('.collection-filter-tag');
    filterTags.forEach((tag, index) => {
      tag.style.opacity = '0';
      tag.style.transform = 'translateY(-10px)';
      
      setTimeout(() => {
        tag.style.transition = 'all 0.3s ease';
        tag.style.opacity = '1';
        tag.style.transform = 'translateY(0)';
      }, index * 50);
    });
  }

  // Method to handle filter tag animations
  handleFilterTagAnimations() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          const addedNodes = Array.from(mutation.addedNodes);
          const filterTags = addedNodes.filter(node => 
            node.nodeType === Node.ELEMENT_NODE && 
            node.classList && 
            node.classList.contains('collection-filter-tag')
          );
          
          if (filterTags.length > 0) {
            this.animateFilterTags();
          }
        }
      });
    });

    const activeFiltersContainer = document.querySelector('.collection-active-filters');
    if (activeFiltersContainer) {
      observer.observe(activeFiltersContainer, { childList: true, subtree: true });
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const collection = new CollectionAZZoenGuest();
  
  // Initialize filter tag animations
  collection.handleFilterTagAnimations();
  
  // Animate existing filter tags
  collection.animateFilterTags();
});

// Handle page visibility changes (for performance)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    // Page became visible, refresh any dynamic content if needed
    const collection = document.querySelector('.collection-az-zoen-guest');
    if (collection) {
      // Trigger any necessary updates
      window.dispatchEvent(new Event('resize'));
    }
  }
});

// Export for potential external use
window.CollectionAZZoenGuest = CollectionAZZoenGuest;
