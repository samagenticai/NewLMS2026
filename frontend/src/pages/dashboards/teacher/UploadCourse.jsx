import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UploadCourse = ({ user, activeCategory }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: activeCategory || 'LIVE VIRTUAL',
    price: '',
    videoUrl: '',
    secondaryVideoUrl: '',
    zoomLink: '',
    zoomPassword: '',
    youtubeLinks: [''],
    campusAddress: '',
  });
  
  // Update category when activeCategory changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      category: activeCategory || 'LIVE VIRTUAL'
    }));
  }, [activeCategory]);
  
  // Weekly timetable schedule (simpler for UI)
  const [schedule, setSchedule] = useState([
    { day: 'Monday', time: '10:00 AM', topic: '' }
  ]);
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleYoutubeLinkChange = (index, value) => {
    const newYoutubeLinks = [...formData.youtubeLinks];
    newYoutubeLinks[index] = value;
    setFormData({ ...formData, youtubeLinks: newYoutubeLinks });
  };

  const addYoutubeLink = () => {
    setFormData({ ...formData, youtubeLinks: [...formData.youtubeLinks, ''] });
  };

  const removeYoutubeLink = (index) => {
    const newYoutubeLinks = formData.youtubeLinks.filter((_, i) => i !== index);
    setFormData({ ...formData, youtubeLinks: newYoutubeLinks });
  };

  const handleScheduleChange = (index, field, value) => {
    const newSchedule = [...schedule];
    newSchedule[index][field] = value;
    setSchedule(newSchedule);
  };

  const addScheduleRow = () => {
    setSchedule([...schedule, { day: 'Monday', time: '10:00 AM', topic: '' }]);
  };

  const removeScheduleRow = (index) => {
    const newSchedule = schedule.filter((_, i) => i !== index);
    setSchedule(newSchedule);
  };

  const handleThumbnailChange = (e) => {
    setThumbnail(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('price', formData.price);
      data.append('videoUrl', formData.videoUrl); // Primary preview
      data.append('secondaryVideoUrl', formData.secondaryVideoUrl); // Secondary preview
      
      // We will set videoUrl as the first element of previewVideos natively
      const previews = [formData.videoUrl];
      if (formData.secondaryVideoUrl) previews.push(formData.secondaryVideoUrl);
      data.append('previewVideos', JSON.stringify(previews));
      
      // Category Specific Data
      if (formData.category === 'LIVE VIRTUAL') {
        data.append('zoomLink', formData.zoomLink);
        data.append('zoomPassword', formData.zoomPassword);
        data.append('schedule', JSON.stringify(schedule));
      } else if (formData.category === 'OFFLINE') {
        const validYoutubeLinks = formData.youtubeLinks.filter(link => link.trim() !== '');
        data.append('youtubeLinks', JSON.stringify(validYoutubeLinks));
      } else if (formData.category === 'ON-CAMPUS') {
        data.append('campusAddress', formData.campusAddress);
        data.append('schedule', JSON.stringify(schedule));
      } else if (formData.category === 'HOME TUITION') {
        data.append('schedule', JSON.stringify(schedule));
      }
      
      if (thumbnail) {
        data.append('thumbnail', thumbnail);
      }

      await axios.post('/course', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Course uploaded successfully! It is now visible on the category page.');
      setFormData({
        title: '',
        description: '',
        category: 'LIVE VIRTUAL',
        price: '',
        videoUrl: '',
        secondaryVideoUrl: '',
        zoomLink: '',
        zoomPassword: '',
        youtubeLinks: [''],
        campusAddress: '',
      });
      setSchedule([{ day: 'Monday', time: '10:00 AM', topic: '' }]);
      setThumbnail(null);
    } catch (err) {
      alert('Error uploading course: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Upload Course</h2>

      <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Course Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter course title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter course description"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100 cursor-not-allowed"
            >
              <option value="LIVE VIRTUAL">LIVE VIRTUAL (Zoom)</option>
              <option value="OFFLINE">OFFLINE (YouTube)</option>
              <option value="ON-CAMPUS">ON-CAMPUS (Physical Hub)</option>
              <option value="HOME TUITION">HOME TUITION (Personal Tutor)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Category is locked to your selected category in the dashboard</p>
          </div>

          {/* Conditional Fields based on Category */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-4">
            <h3 className="font-semibold text-gray-700">Category Specific Details</h3>
            
            {formData.category === 'LIVE VIRTUAL' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Zoom Meeting Link <span className="text-gray-500 text-xs">(Optional)</span></label>
                    <input
                      type="url"
                      name="zoomLink"
                      value={formData.zoomLink}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://zoom.us/j/... (Optional)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Zoom Passcode <span className="text-gray-500 text-xs">(Optional)</span></label>
                    <input
                      type="text"
                      name="zoomPassword"
                      value={formData.zoomPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123456 (Optional)"
                    />
                  </div>
                </div>
              </>
            )}

            {formData.category === 'OFFLINE' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">YouTube Video Links (Lectures)</label>
                {formData.youtubeLinks.map((link, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="url"
                      value={link}
                      onChange={(e) => handleYoutubeLinkChange(index, e.target.value)}
                      required={index === 0}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`https://youtube.com/watch?v=... (${index + 1})`}
                    />
                    {formData.youtubeLinks.length > 1 && (
                      <button type="button" onClick={() => removeYoutubeLink(index)} className="px-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">X</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addYoutubeLink} className="text-sm text-blue-600 mt-2 hover:underline">
                  + Add Another Video Link
                </button>
              </div>
            )}

            {formData.category === 'ON-CAMPUS' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campus Full Address <span className="text-gray-500 text-xs">(Optional)</span></label>
                <textarea
                  name="campusAddress"
                  value={formData.campusAddress}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Street, Building, City, Zip Code (Optional)"
                />
              </div>
            )}

            {(formData.category === 'LIVE VIRTUAL' || formData.category === 'ON-CAMPUS' || formData.category === 'HOME TUITION') && (
              <div className="mt-4 border-t border-gray-200 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Weekly Schedule & Topics <span className="text-gray-500 text-xs">(Optional)</span></label>
                {schedule.map((sch, index) => (
                  <div key={index} className="flex gap-2 mb-2 items-center">
                    <select
                      value={sch.day}
                      onChange={(e) => handleScheduleChange(index, 'day', e.target.value)}
                      className="w-1/4 px-2 py-2 border border-gray-300 rounded-lg focus:outline-none"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <input
                      type="text"
                      value={sch.time}
                      onChange={(e) => handleScheduleChange(index, 'time', e.target.value)}
                      placeholder="e.g. 10:00 AM - 11:30 AM"
                      className="w-1/4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                    />
                    <input
                      type="text"
                      value={sch.topic}
                      onChange={(e) => handleScheduleChange(index, 'topic', e.target.value)}
                      placeholder="Topic (Optional)"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                    />
                    {schedule.length > 1 && (
                      <button type="button" onClick={() => removeScheduleRow(index)} className="px-2 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">X</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addScheduleRow} className="text-sm text-blue-600 mt-2 hover:underline">
                  + Add Schedule Row
                </button>
              </div>
            )}
          </div>
        {/* Global Details Wrap */}
        <div className="space-y-6 pt-4 border-t border-gray-200">

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price ($)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter course price"
            />
          </div>

          {/* Preview Video URL - DEMO VIDEO */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📹 Demo Video Link (YouTube) <span className="text-gray-500 text-xs">(Optional)</span>
            </label>
            <input
              type="url"
              name="videoUrl"
              value={formData.videoUrl}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Paste YouTube link: https://www.youtube.com/watch?v=..."
            />
            <p className="text-xs text-gray-500 mt-2">
              ✓ Paste your YouTube video link here - it will be embedded directly on the course preview page
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Supported: YouTube (youtube.com), Vimeo (vimeo.com), or MP4 video URLs
            </p>
          </div>

          {/* Secondary Preview Video URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📹 Secondary Demo Video Link (YouTube) <span className="text-gray-500 text-xs">(Optional)</span>
            </label>
            <input
              type="url"
              name="secondaryVideoUrl"
              value={formData.secondaryVideoUrl}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Paste YouTube link: https://www.youtube.com/watch?v=..."
            />
            <p className="text-xs text-gray-500 mt-2">
              ✓ Paste your second YouTube video link here - it will be shown next to the primary demo video
            </p>
          </div>

          {/* Thumbnail Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Course Thumbnail</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {thumbnail && (
              <p className="text-sm text-gray-600 mt-2">Selected: {thumbnail.name}</p>
            )}
          </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
          >
            {loading ? 'Uploading...' : 'Upload Course'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadCourse;
