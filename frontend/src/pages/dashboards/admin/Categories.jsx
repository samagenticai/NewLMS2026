import React, { useState } from 'react';

const Categories = () => {
  const [categories, setCategories] = useState([
    { id: 1, name: 'Web Development' },
    { id: 2, name: 'Graphic Design' },
    { id: 3, name: 'Digital Marketing' }
  ]);
  const [formData, setFormData] = useState({ name: '' });
  const [showForm, setShowForm] = useState(false);

  const addCategory = () => {
    if (formData.name.trim()) {
      setCategories([...categories, { id: Date.now(), name: formData.name }]);
      setFormData({ name: '' });
      setShowForm(false);
      alert('Category added successfully!');
    }
  };

  const deleteCategory = (id) => {
    if (window.confirm('Are you sure?')) {
      setCategories(categories.filter(cat => cat.id !== id));
      alert('Category deleted successfully!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Categories</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Category'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ name: e.target.value })}
              placeholder="Category name"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addCategory}
              className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 font-medium"
            >
              Add
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(category => (
          <div key={category.id} className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 text-sm">
                Edit
              </button>
              <button
                onClick={() => deleteCategory(category.id)}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;
