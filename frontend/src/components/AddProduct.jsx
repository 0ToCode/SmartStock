import { useState } from 'react';
import { API_BASE_URL, LOW_STOCK_THRESHOLD, getErrorMessage } from '../utils/helpers';

const EMPTY_FORM = {
    productName: '',
    description: '',
    category: '',
    price: '',
    quantity: ''
};

function AddProduct({ onProductAdded, onViewProducts }) {

    const [formData, setFormData] = useState(EMPTY_FORM);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

    };

    const handleReset = () => {

        setFormData(EMPTY_FORM);
        setError('');
        setSuccess('');

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (
            !formData.productName.trim() ||
            !formData.category.trim() ||
            formData.price === '' ||
            formData.quantity === ''
        ) {
            setError('Please fill in all required fields.');
            return;
        }

        const price = Number(formData.price);
        const quantity = Number(formData.quantity);

        if (!Number.isFinite(price) || !Number.isFinite(quantity)) {
            setError('Price and quantity must be valid numbers.');
            return;
        }

        if (price < 0 || quantity < 0) {
            setError('Price and quantity cannot be negative.');
            return;
        }

        if (!Number.isInteger(quantity)) {
            setError('Quantity must be a whole number.');
            return;
        }

        try {

            setLoading(true);

            const response = await fetch(`${API_BASE_URL}/api/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    productName: formData.productName.trim(),
                    description: formData.description.trim(),
                    category: formData.category.trim(),
                    price,
                    quantity
                })
            });

            // The response body may be empty or not JSON, so read it safely
            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(data?.message || 'Failed to add product.');
            }

            setSuccess('Product added successfully!');
            setFormData(EMPTY_FORM);

            // Refresh the product list and dashboard data
            if (onProductAdded) {
                onProductAdded();
            }

        } catch (err) {

            setError(getErrorMessage(err, 'Something went wrong.'));

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="row g-3 g-xl-4">

            <div className="col-12 col-xl-8">

                <div className="sk-card p-3 p-md-4">

                    <div className="mb-4">
                        <h2 className="sk-section-title">
                            <i className="bi bi-plus-circle me-2 text-primary" aria-hidden="true"></i>
                            Add New Product
                        </h2>
                        <p className="sk-section-subtitle">
                            Fields marked with * are required
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            <i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>
                            {error}
                        </div>
                    )}

                    {success && (

                        <div
                            className="alert alert-success d-flex flex-wrap align-items-center gap-2"
                            role="alert"
                        >

                            <span>
                                <i className="bi bi-check-circle me-2" aria-hidden="true"></i>
                                {success}
                            </span>

                            {onViewProducts && (
                                <button
                                    type="button"
                                    className="btn btn-outline-success btn-sm ms-sm-auto"
                                    onClick={onViewProducts}
                                >
                                    <i className="bi bi-box-seam me-1" aria-hidden="true"></i>
                                    View Products
                                </button>
                            )}

                        </div>

                    )}

                    <form onSubmit={handleSubmit} className="sk-form">

                        <div className="row g-3">

                            <div className="col-12 col-md-6">
                                <label htmlFor="productName" className="form-label">
                                    Product Name *
                                </label>
                                <input
                                    id="productName"
                                    type="text"
                                    name="productName"
                                    className="form-control"
                                    placeholder="Enter product name"
                                    value={formData.productName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="category" className="form-label">
                                    Category *
                                </label>
                                <input
                                    id="category"
                                    type="text"
                                    name="category"
                                    className="form-control"
                                    placeholder="Enter category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="price" className="form-label">
                                    Price *
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text">₹</span>
                                    <input
                                        id="price"
                                        type="number"
                                        name="price"
                                        className="form-control"
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="col-12 col-md-6">
                                <label htmlFor="quantity" className="form-label">
                                    Quantity *
                                </label>
                                <input
                                    id="quantity"
                                    type="number"
                                    name="quantity"
                                    className="form-control"
                                    placeholder="Enter quantity"
                                    min="0"
                                    step="1"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12">
                                <label htmlFor="description" className="form-label">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    className="form-control"
                                    rows="4"
                                    placeholder="Enter product description"
                                    value={formData.description}
                                    onChange={handleChange}
                                ></textarea>
                            </div>

                        </div>

                        <div className="d-flex flex-wrap gap-2 mt-4">

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                        Adding Product...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-plus-lg me-1" aria-hidden="true"></i>
                                        Add Product
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={handleReset}
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>
                                Reset
                            </button>

                        </div>

                    </form>

                </div>

            </div>

            <div className="col-12 col-xl-4">

                <div className="sk-card p-3 p-md-4">

                    <h3 className="sk-section-title mb-3">
                        <i className="bi bi-lightbulb me-2 text-warning" aria-hidden="true"></i>
                        Good to know
                    </h3>

                    <ul className="text-muted small ps-3 mb-0">
                        <li className="mb-2">
                            Products with a quantity of {LOW_STOCK_THRESHOLD} or below are marked as Low Stock.
                        </li>
                        <li className="mb-2">
                            Price is stored in rupees and quantity must be a whole number.
                        </li>
                        <li>
                            After saving, the product list and dashboard refresh automatically.
                        </li>
                    </ul>

                </div>

            </div>

        </div>

    );

}

export default AddProduct;