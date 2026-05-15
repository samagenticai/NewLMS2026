#!/usr/bin/env node

/**
 * CREATE TEST DATA FOR LIVE CLASS FEATURE
 * Creates teacher, course, student, enrollment, and live class
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const User = require('./modules/user/model');
const Course = require('./modules/course/model');
const Enrollment = require('./modules/enrollment/model');
const LiveClass = require('./modules/liveClass/model');

async function createTestData() {
  try {
    console.log('\n📊 CREATING TEST DATA FOR LIVE CLASS FEATURE\n');
    console.log('─'.repeat(50));

    // Connect to MongoDB
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected!\n');

    // Clear existing test data
    console.log('🗑️  Clearing existing test data...');
    await User.deleteMany({ email: { $in: ['teacher@test.com', 'student@test.com'] } });
    await Course.deleteMany({ title: 'React Fundamentals' });
    await Enrollment.deleteMany({});
    await LiveClass.deleteMany({ title: 'React Q&A Session' });
    console.log('✅ Cleared!\n');

    // CREATE TEACHER
    console.log('👨‍🏫 Creating Teacher...');
    const teacher = new User({
      name: 'Ahmad Khan (Teacher)',
      email: 'teacher@test.com',
      password: 'password123', // In production, this would be hashed
      role: 'teacher',
      phone: '03001234567',
      bio: 'React Expert and Online Instructor'
    });
    await teacher.save();
    console.log(`✅ Teacher created: ${teacher._id}`);
    console.log(`   Email: teacher@test.com\n`);

    // CREATE COURSE
    console.log('📚 Creating Course...');
    const course = new Course({
      title: 'React Fundamentals',
      description: 'Learn React from scratch',
      category: 'Programming',
      teacher: teacher._id,
      price: 5000,
      image: 'https://via.placeholder.com/300x200?text=React',
      rating: 4.5,
      students: 1
    });
    await course.save();
    console.log(`✅ Course created: ${course._id}`);
    console.log(`   Title: React Fundamentals`);
    console.log(`   Teacher: ${teacher.name}\n`);

    // CREATE STUDENT 1
    console.log('👨‍🎓 Creating Student 1...');
    const student1 = new User({
      name: 'Ali Hassan (Student)',
      email: 'student@test.com',
      password: 'password123',
      role: 'student',
      phone: '03009876543',
      bio: 'Learning React Development'
    });
    await student1.save();
    console.log(`✅ Student 1 created: ${student1._id}`);
    console.log(`   Email: student@test.com\n`);

    // CREATE STUDENT 2 (Optional)
    console.log('👨‍🎓 Creating Student 2...');
    const student2 = new User({
      name: 'Fatima Ahmed (Student)',
      email: 'student2@test.com',
      password: 'password123',
      role: 'student',
      phone: '03007654321',
      bio: 'Web Development Enthusiast'
    });
    await student2.save();
    console.log(`✅ Student 2 created: ${student2._id}\n`);

    // ENROLL STUDENT 1 IN COURSE
    console.log('📝 Enrolling Student 1 in Course...');
    const enrollment1 = new Enrollment({
      student: student1._id,
      course: course._id,
      teacher: teacher._id,
      progress: 0,
      paymentStatus: 'paid'
    });
    await enrollment1.save();
    console.log(`✅ Enrollment created: ${enrollment1._id}`);
    console.log(`   Student: ${student1.name}`);
    console.log(`   Course: ${course.title}\n`);

    // ENROLL STUDENT 2 IN COURSE
    console.log('📝 Enrolling Student 2 in Course...');
    const enrollment2 = new Enrollment({
      student: student2._id,
      course: course._id,
      teacher: teacher._id,
      progress: 0,
      paymentStatus: 'paid'
    });
    await enrollment2.save();
    console.log(`✅ Enrollment created: ${enrollment2._id}\n`);

    // CREATE LIVE CLASS
    console.log('🎓 Creating Live Class (Scheduled for future)...');
    
    // Schedule for tomorrow at 2 PM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0);

    const liveClass = new LiveClass({
      course: course._id,
      teacher: teacher._id,
      title: 'React Q&A Session',
      description: 'Live Q&A about React hooks, state management, and best practices',
      scheduledAt: tomorrow,
      duration: 60,
      meetingId: '86046007261', // From earlier test
      zoomLink: 'https://us05web.zoom.us/j/86046007261',
      startUrl: 'https://us05web.zoom.us/s/86046007261?zak=eyJ0eXAiOiJKV1QiL...'
    });
    await liveClass.save();
    console.log(`✅ Live Class created: ${liveClass._id}`);
    console.log(`   Title: ${liveClass.title}`);
    console.log(`   Teacher: ${teacher.name}`);
    console.log(`   Course: ${course.title}`);
    console.log(`   Scheduled: ${tomorrow.toLocaleString()}\n`);

    // CREATE ANOTHER LIVE CLASS (PAST)
    console.log('🎓 Creating Live Class (Past - for testing history)...');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(14, 0, 0, 0);

    const pastLiveClass = new LiveClass({
      course: course._id,
      teacher: teacher._id,
      title: 'React Introduction',
      description: 'Intro to React and component basics',
      scheduledAt: yesterday,
      duration: 60,
      meetingId: '86046007262',
      zoomLink: 'https://us05web.zoom.us/j/86046007262',
      startUrl: 'https://us05web.zoom.us/s/86046007262?zak=...',
      isCompleted: true
    });
    await pastLiveClass.save();
    console.log(`✅ Past Live Class created: ${pastLiveClass._id}`);
    console.log(`   Title: ${pastLiveClass.title}`);
    console.log(`   Date: ${yesterday.toLocaleString()}\n`);

    // SUCCESS
    console.log('─'.repeat(50));
    console.log('\n✅ ALL TEST DATA CREATED SUCCESSFULLY!\n');

    console.log('📋 TEST CREDENTIALS:');
    console.log('─'.repeat(50));
    console.log('TEACHER:');
    console.log(`  Email: teacher@test.com`);
    console.log(`  Password: password123`);
    console.log(`  Role: teacher\n`);

    console.log('STUDENT 1:');
    console.log(`  Email: student@test.com`);
    console.log(`  Password: password123`);
    console.log(`  Role: student\n`);

    console.log('STUDENT 2:');
    console.log(`  Email: student2@test.com`);
    console.log(`  Password: password123`);
    console.log(`  Role: student\n`);

    console.log('📊 DATABASE RECORDS:');
    console.log('─'.repeat(50));
    console.log(`Teacher ID: ${teacher._id}`);
    console.log(`Course ID: ${course._id}`);
    console.log(`Student 1 ID: ${student1._id}`);
    console.log(`Student 2 ID: ${student2._id}`);
    console.log(`Live Class ID: ${liveClass._id}`);
    console.log(`Enrollment 1 ID: ${enrollment1._id}`);
    console.log(`Enrollment 2 ID: ${enrollment2._id}\n`);

    console.log('🚀 NEXT STEPS:');
    console.log('─'.repeat(50));
    console.log('1. Go to http://localhost:5173');
    console.log('2. Login as student: student@test.com');
    console.log('3. Go to "Live Classes" page in dashboard');
    console.log('4. ✅ You should see "React Q&A Session" scheduled for tomorrow');
    console.log('5. The teacher name and course name should appear');
    console.log('6. You can see both upcoming and past classes with filters\n');

    console.log('🔍 DEBUG:');
    console.log('─'.repeat(50));
    console.log('If you still don\'t see the classes:');
    console.log('1. Check browser console for errors');
    console.log('2. Open DevTools Network tab and check /live-class/student/available response');
    console.log('3. Make sure you\'re logged in as the student user');
    console.log('4. Verify enrollment exists in database\n');

    await mongoose.connection.close();
    console.log('✅ Database connection closed.\n');

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run the script
createTestData();
