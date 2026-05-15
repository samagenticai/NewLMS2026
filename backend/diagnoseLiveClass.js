#!/usr/bin/env node

/**
 * DIAGNOSTIC SCRIPT - Check why student can't see live classes
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./modules/user/model');
const Course = require('./modules/course/model');
const Enrollment = require('./modules/enrollment/model');
const LiveClass = require('./modules/liveClass/model');

async function diagnose() {
  try {
    console.log('\n🔍 LIVE CLASS DIAGNOSTIC SCRIPT\n');
    console.log('═'.repeat(60));

    // Connect
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find student you@gmail.com
    console.log('📋 STEP 1: Finding student you@gmail.com...');
    const student = await User.findOne({ email: 'you@gmail.com' });

    if (!student) {
      console.log('❌ Student not found: you@gmail.com');
      console.log('\n📊 Available users:');
      const users = await User.find().select('email name role');
      users.forEach(u => {
        console.log(`   - ${u.email} (${u.role})`);
      });
      throw new Error('Student not found');
    }

    console.log(`✅ Found: ${student.name} (${student.email})`);
    console.log(`   ID: ${student._id}`);
    console.log(`   Role: ${student.role}\n`);

    // Check enrollments
    console.log('📋 STEP 2: Checking enrollments for this student...');
    const enrollments = await Enrollment.find({ student: student._id })
      .populate('course', 'title _id')
      .populate('teacher', 'name _id');

    if (enrollments.length === 0) {
      console.log('❌ PROBLEM: Student has NO enrollments!');
      console.log('   This is why they can\'t see any live classes.\n');

      // Show available courses
      console.log('📚 Available courses to enroll in:');
      const courses = await Course.find().select('title teacher _id');
      for (let course of courses) {
        console.log(`   - ${course.title} (ID: ${course._id})`);
      }
    } else {
      console.log(`✅ Student enrolled in ${enrollments.length} course(s):`);
      enrollments.forEach(e => {
        console.log(`   - ${e.course?.title} (Teacher: ${e.teacher?.name})`);
      });
    }

    console.log();

    // Check live classes for enrolled courses
    if (enrollments.length > 0) {
      console.log('📋 STEP 3: Checking live classes for enrolled courses...');
      const courseIds = enrollments.map(e => e.course?._id).filter(Boolean);

      const liveClasses = await LiveClass.find({ course: { $in: courseIds } })
        .populate('course', 'title')
        .populate('teacher', 'name');

      if (liveClasses.length === 0) {
        console.log('❌ PROBLEM: No live classes for enrolled courses!');
        console.log('   Teacher hasn\'t created any live classes yet.\n');
      } else {
        console.log(`✅ Found ${liveClasses.length} live class(es):`);
        liveClasses.forEach(lc => {
          const date = new Date(lc.scheduledAt);
          console.log(`   - ${lc.title}`);
          console.log(`     Course: ${lc.course?.title}`);
          console.log(`     Teacher: ${lc.teacher?.name}`);
          console.log(`     Scheduled: ${date.toLocaleString()}`);
          console.log(`     Zoom: ${lc.zoomLink ? '✅ Yes' : '❌ No'}\n`);
        });
      }
    }

    // Check all live classes in system
    console.log('📋 STEP 4: All live classes in system:');
    const allLiveClasses = await LiveClass.find()
      .populate('course', 'title')
      .populate('teacher', 'name');

    if (allLiveClasses.length === 0) {
      console.log('❌ NO LIVE CLASSES IN DATABASE');
      console.log('   Run: node createTestData.js\n');
    } else {
      console.log(`Total: ${allLiveClasses.length} class(es)`);
      allLiveClasses.forEach(lc => {
        const date = new Date(lc.scheduledAt);
        console.log(`   - ${lc.title} | Course: ${lc.course?.title} | ${date.toLocaleString()}`);
      });
    }

    console.log('\n' + '═'.repeat(60));
    console.log('🎯 DIAGNOSIS COMPLETE\n');

    // Solutions
    if (enrollments.length === 0) {
      console.log('🔧 SOLUTION:');
      console.log('Student is not enrolled in any course.\n');
      console.log('Option 1: Create test data');
      console.log('  $ node createTestData.js\n');
      console.log('Option 2: Manually enroll student');
      console.log('  Use the course enrollment page in the LMS\n');
    } else if (allLiveClasses.length === 0) {
      console.log('🔧 SOLUTION:');
      console.log('No live classes exist yet.\n');
      console.log('Create live classes as a teacher:\n');
      console.log('  1. Login as teacher');
      console.log('  2. Go to Dashboard → Live Classes');
      console.log('  3. Click "Schedule Live Class"');
      console.log('  4. Select one of these courses:');
      enrollments.forEach(e => {
        console.log(`     - ${e.course?.title}`);
      });
    }

    await mongoose.connection.close();
    console.log('\n✅ Diagnostic complete.\n');

  } catch (error) {
    console.error('\n❌ ERROR:', error.message, '\n');
    process.exit(1);
  }
}

diagnose();
