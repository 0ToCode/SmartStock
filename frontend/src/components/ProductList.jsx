
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
    API_BASE_URL,
    LOW_STOCK_THRESHOLD,
    formatPrice,
    isLowStock
} from '../utils/helpers';

import EditProductModal from './EditProductModal';

const MODAL_TITLE_ID = 'product-details-modal-title';

// Reusable stock status badge
function StockBadge({ product }) {
    return isLowStock(product) ? (
        <span className="badge bg-danger">
            <i className="bi bi-exclamation-circle me-1" aria-hidden="true"></i>
            Low Stock
        </span>
    ) : (
        <span className="badge bg-success">
            <i className="bi bi-check-circle me-1" aria-hidden="true"></i>
            In Stock
        </span>
    );
}

// Reusable detail item
function DetailItem({ icon, label, children }) {
    return (
        <div className="sk-detail-item">
            <span className="sk-detail-label">
                <i className={`bi ${icon} me-1`} aria-hidden="true"></i>
                {label}
            </span>

            <div className="fw-semibold text-break">
                {children}
            </div>
        </div>
    );
}

// Product details modal
function ProductDetailsModal({ product, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const previouslyFocusedElement = document.activeElement;
        dialogRef.current?.focus();

        return () => {
            if (
                previouslyFocusedElement &&
                typeof previouslyFocusedElement.focus === 'function' &&
                document.contains(previouslyFocusedElement)
            ) {
                previouslyFocusedElement.focus();
            }
        };
    }, []);

    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        const originalPaddingRight = document.body.style.paddingRight;

        const scrollbarWidth =
            window.innerWidth - document.documentElement.clientWidth;

        document.body.style.overflow = 'hidden';

        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
                return;
            }

            if (event.key !== 'Tab' || !dialogRef.current) {
                return;
            }

            const focusableElements = dialogRef.current.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );

            if (focusableElements.length === 0) {
                event.preventDefault();
                return;
            }

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            const activeElement = document.activeElement;

            if (
                event.shiftKey &&
                (activeElement === firstElement || activeElement === dialogRef.current)
            ) {
                event.preventDefault();
                lastElement.focus();
            } else if (
                !event.shiftKey &&
                activeElement === lastElement
            ) {
                event.preventDefault();
                firstElement.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const handleOutsideMouseDown = (event) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    return createPortal(
        <>
            <div className="modal-backdrop show"></div>

            <div
                className="modal d-block"
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
                aria-labelledby={MODAL_TITLE_ID}
                onMouseDown={handleOutsideMouseDown}
            >
                <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
                    <div
                        className="modal-content border-0 shadow"
                        ref={dialogRef}
                        tabIndex="-1"
                    >
                        <div className="modal-header">
                            <h5 className="modal-title d-flex align-items-center gap-2" id={MODAL_TITLE_ID}>
                                <span className="sk-modal-icon">
                                    <i className="bi bi-info-circle" aria-hidden="true"></i>
                                </span>
                                Product Details
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Close product details"
                                onClick={onClose}
                            ></button>
                        </div>

                        <div className="modal-body">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                                <div className="min-w-0">
                                    <h4 className="mb-1 text-break">
                                        {product.productName || 'Unnamed Product'}
                                    </h4>

                                    <span className="badge sk-category-badge">
                                        {product.category || 'N/A'}
                                    </span>
                                </div>

                                <StockBadge product={product} />
                            </div>

                            <div className="row g-3">
                                <div className="col-12 col-sm-6">
                                    <DetailItem icon="bi-hash" label="Product ID">
                                        {product.productId ?? 'N/A'}
                                    </DetailItem>
                                </div>

                                <div className="col-12 col-sm-6">
                                    <DetailItem icon="bi-tag" label="Category">
                                        {product.category || 'N/A'}
                                    </DetailItem>
                                </div>

                                <div className="col-12 col-sm-6">
                                    <DetailItem icon="bi-currency-rupee" label="Price">
                                        {formatPrice(product.price)}
                                    </DetailItem>
                                </div>

                                <div className="col-12 col-sm-6">
                                    <DetailItem icon="bi-boxes" label="Available Quantity">
                                        {product.quantity ?? 'N/A'}
                                    </DetailItem>
                                </div>

                                <div className="col-12">
                                    <DetailItem icon="bi-card-text" label="Description">
                                        <span className="fw-normal">
                                            {product.description || 'No description available.'}
                                        </span>
                                    </DetailItem>
                                </div>

                                <div className="col-12">
                                    <DetailItem icon="bi-clipboard-check" label="Stock Status">
                                        <StockBadge product={product} />

                                        {isLowStock(product) && (
                                            <small className="text-danger fw-normal ms-2">
                                                Quantity is {LOW_STOCK_THRESHOLD} or below. Consider restocking.
                                            </small>
                                        )}
                                    </DetailItem>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={onClose}
                            >
                                <i className="bi bi-x-lg me-1" aria-hidden="true"></i>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>,
        document.body
    );
}

// Main Product List
function ProductList({ products, loading, error, onRefresh }) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);

    // Get unique categories
    const categories = useMemo(() => {
        return [
            ...new Set(
                products
                    .map(product => product.category)
                    .filter(Boolean)
            )
        ].sort((a, b) => String(a).localeCompare(String(b)));
    }, [products]);

    // Search and category filtering
    const filteredProducts = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return products.filter(product => {
            const matchesSearch = String(product.productName || '')
                .toLowerCase()
                .includes(searchText);

            const matchesCategory =
                category === '' || product.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [products, search, category]);

    const hasActiveFilters = search.trim() !== '' || category !== '';
    const showInitialLoading = loading && products.length === 0;
    const showTable = !showInitialLoading && (!error || products.length > 0);

    const clearFilters = () => {
        setSearch('');
        setCategory('');
    };

    const handleRefresh = () => {
        setSelectedProduct(null);
        setEditingProduct(null);
        onRefresh();
    };

    const closeModal = useCallback(() => {
        setSelectedProduct(null);
    }, []);

    // Called after successful product update
    const handleProductUpdated = () => {
        setEditingProduct(null);
        onRefresh();
    };

    // Delete Product
    const handleDeleteProduct = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.productName}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/products/${product.productId}`,
                {
                    method: 'DELETE'
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message || data?.error || 'Unable to delete product.'
                );
            }

            window.alert('Product deleted successfully!');
            onRefresh();

        } catch (error) {
            window.alert(error.message || 'Something went wrong.');
        }
    };

    return (
        <div className="sk-card p-3 p-md-4">

            {/* Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="sk-section-title">
                        <i className="bi bi-box-seam me-2 text-primary" aria-hidden="true"></i>
                        Product List
                    </h2>

                    <p className="sk-section-subtitle">
                        Showing {filteredProducts.length} of {products.length} products
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleRefresh}
                    disabled={loading}
                >
                    {loading ? (
                        <span className="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                    ) : (
                        <i className="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>
                    )}
                    Refresh Products
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="alert alert-danger d-flex flex-wrap align-items-center gap-2" role="alert">
                    <i className="bi bi-exclamation-triangle" aria-hidden="true"></i>
                    <span>{error}</span>

                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm ms-md-auto"
                        onClick={handleRefresh}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Loading */}
            {showInitialLoading && (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>

                    <p className="mt-2 mb-0 text-muted">
                        Loading products...
                    </p>
                </div>
            )}

            {showTable && (
                <>
                    {/* Search and Filters */}
                    <div className="row g-3 mb-4">
                        <div className="col-12 col-md-5">
                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-search" aria-hidden="true"></i>
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search products by name..."
                                    aria-label="Search products by name"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-12 col-sm-6 col-md-4">
                            <select
                                className="form-select"
                                aria-label="Filter by category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="">All Categories</option>

                                {categories.map(cat => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <button
                                type="button"
                                className="btn btn-outline-secondary w-100"
                                onClick={clearFilters}
                            >
                                <i className="bi bi-x-circle me-1" aria-hidden="true"></i>
                                Clear Filters
                            </button>
                        </div>
                    </div>

                    {/* Product Table */}
                    <div className="table-responsive border rounded-3">
                        <table className="table table-hover align-middle sk-table">
                            <thead>
                                <tr>
                                    <th scope="col">ID</th>
                                    <th scope="col">Product</th>
                                    <th scope="col">Category</th>
                                    <th scope="col">Price</th>
                                    <th scope="col">Quantity</th>
                                    <th scope="col">Status</th>
                                    <th scope="col" className="text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product, index) => (
                                    <tr
                                        key={product.productId ?? `${product.productName}-${index}`}
                                        className={isLowStock(product) ? 'table-danger' : ''}
                                    >
                                        <td className="text-muted">
                                            {product.productId}
                                        </td>

                                        <td>
                                            <div className="sk-product-cell">
                                                <span className="sk-product-icon">
                                                    <i className="bi bi-box" aria-hidden="true"></i>
                                                </span>

                                                <div className="min-w-0">
                                                    <div className="fw-semibold">
                                                        {product.productName || 'Unnamed Product'}
                                                    </div>

                                                    {product.description && (
                                                        <span className="sk-cell-desc text-truncate d-none d-md-block">
                                                            {product.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="badge sk-category-badge">
                                                {product.category || 'N/A'}
                                            </span>
                                        </td>

                                        <td className="text-nowrap">
                                            {formatPrice(product.price)}
                                        </td>

                                        <td>
                                            {product.quantity ?? 'N/A'}
                                        </td>

                                        <td>
                                            <StockBadge product={product} />
                                        </td>

                                        {/* Actions */}
                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2 flex-wrap">

                                                {/* View Button */}
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary btn-sm"
                                                    aria-label={`View details for ${product.productName || 'product'}`}
                                                    onClick={() => setSelectedProduct(product)}
                                                >
                                                    <i className="bi bi-eye me-1" aria-hidden="true"></i>
                                                    View
                                                </button>

                                                {/* Edit Button */}
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-warning btn-sm"
                                                    aria-label={`Edit ${product.productName || 'product'}`}
                                                    onClick={() => setEditingProduct(product)}
                                                >
                                                    <i className="bi bi-pencil-square me-1" aria-hidden="true"></i>
                                                    Edit
                                                </button>

                                                {/* Delete Button */}
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    aria-label={`Delete ${product.productName || 'product'}`}
                                                    onClick={() => handleDeleteProduct(product)}
                                                >
                                                    <i className="bi bi-trash me-1" aria-hidden="true"></i>
                                                    Delete
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Empty State */}
                        {filteredProducts.length === 0 && (
                            <div className="text-center py-4">
                                <i className="bi bi-search fs-2 text-muted" aria-hidden="true"></i>

                                <p className="text-muted mt-2 mb-0">
                                    {hasActiveFilters
                                        ? 'No matching products found.'
                                        : 'No products available.'}
                                </p>

                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        className="btn btn-link btn-sm"
                                        onClick={clearFilters}
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top">
                        <small className="text-muted">
                            Total Products: {products.length}
                        </small>

                        <small className="text-muted">
                            Low Stock Threshold: {LOW_STOCK_THRESHOLD}
                        </small>
                    </div>
                </>
            )}

            {/* Product Details Modal */}
            {selectedProduct && (
                <ProductDetailsModal
                    product={selectedProduct}
                    onClose={closeModal}
                />
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
                <EditProductModal
                    product={editingProduct}
                    onClose={() => setEditingProduct(null)}
                    onUpdated={handleProductUpdated}
                />
            )}

        </div>
    );
}

export default ProductList;
