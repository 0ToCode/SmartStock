
import { useEffect, useState } from 'react';
import { API_BASE_URL, getErrorMessage } from '../utils/helpers';

function EditProductModal({ product, onClose, onUpdated }) {

    const [formData, setFormData] = useState({
        productName: '',
        category: '',
        price: '',
        quantity: '',
        description: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (product) {
            setFormData({
                productName: product.productName || '',
                category: product.category || '',
                price: product.price ?? '',
                quantity: product.quantity ?? '',
                description: product.description || ''
            });
        }
    }, [product]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const price = Number(formData.price);
        const quantity = Number(formData.quantity);

        if (!formData.productName.trim() || !formData.category.trim()) {
            setError('Product name and category are required.');
            return;
        }

        if (!Number.isFinite(price) || price < 0) {
            setError('Enter a valid non-negative price.');
            return;
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            setError('Quantity must be a non-negative whole number.');
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/products/${product.productId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        ...formData,
                        productName: formData.productName.trim(),
                        category: formData.category.trim(),
                        price,
                        quantity
                    })
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(
                    getErrorMessage(data) || 'Unable to update product.'
                );
            }

            onUpdated();
            onClose();

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-backdrop show">
            <div className="modal d-block" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                    <div className="modal-content">

                        <div className="modal-header">
                            <h5 className="modal-title">
                                <i className="bi bi-pencil-square me-2"></i>
                                Edit Product
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                aria-label="Close"
                            />
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">

                                {error && (
                                    <div className="alert alert-danger">
                                        {error}
                                    </div>
                                )}

                                <div className="mb-3">
                                    <label className="form-label">
                                        Product Name
                                    </label>
                                    <input
                                        type="text"
                                        name="productName"
                                        className="form-control"
                                        value={formData.productName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        name="category"
                                        className="form-control"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="row">
                                    <div className="col-6 mb-3">
                                        <label className="form-label">
                                            Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            className="form-control"
                                            min="0"
                                            step="0.01"
                                            value={formData.price}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-6 mb-3">
                                        <label className="form-label">
                                            Quantity
                                        </label>
                                        <input
                                            type="number"
                                            name="quantity"
                                            className="form-control"
                                            min="0"
                                            step="1"
                                            value={formData.quantity}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        className="form-control"
                                        rows="3"
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={onClose}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default EditProductModal;
