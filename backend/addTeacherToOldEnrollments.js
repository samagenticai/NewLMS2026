/**
 * Migration Script: Add teacher field to old enrollments
 * 
 * Purpose: Purane enrollments records mein jo teacher field nahi hai
 * wo course se teacher ID fetch karke add kar dega
 * 
 * Run: node addTeacherToOldEnrollments.js
 */

const mongoose = require('mongoose');
const Enrollment = require('./modules/enrollment/model');
const Course = require('./modules/course/model');

// Connection string
const dbUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/lms';

async function migrateEnrollments() {
    try {
        // Connect to database
        await mongoose.connect(dbUrl);
        console.log('✅ Connected to MongoDB');

        // Find all enrollments without teacher field
        const enrollmentsWithoutTeacher = await Enrollment.find({ 
            teacher: { $exists: false } 
        }).populate('course');

        console.log(`\n📊 Found ${enrollmentsWithoutTeacher.length} enrollments without teacher field\n`);

        if (enrollmentsWithoutTeacher.length === 0) {
            console.log('✅ All enrollments already have teacher field!');
            await mongoose.connection.close();
            return;
        }

        let updated = 0;
        let failed = 0;

        // Loop through each enrollment and add teacher from course
        for (const enrollment of enrollmentsWithoutTeacher) {
            try {
                if (!enrollment.course) {
                    console.log(`❌ Enrollment ${enrollment._id}: Course not found, skipping...`);
                    failed++;
                    continue;
                }

                if (!enrollment.course.teacher) {
                    console.log(`❌ Enrollment ${enrollment._id}: Course has no teacher, skipping...`);
                    failed++;
                    continue;
                }

                // Add teacher to enrollment
                enrollment.teacher = enrollment.course.teacher;
                
                // Add default status if not present
                if (!enrollment.status) {
                    enrollment.status = 'active';
                }

                await enrollment.save();
                updated++;
                console.log(`✅ Updated: ${enrollment._id} - Teacher: ${enrollment.teacher}`);
            } catch (err) {
                failed++;
                console.log(`❌ Error updating ${enrollment._id}:`, err.message);
            }
        }

        console.log(`\n${'='.repeat(60)}`);
        console.log(`📈 Migration Complete!`);
        console.log(`${'='.repeat(60)}`);
        console.log(`✅ Updated: ${updated} enrollments`);
        console.log(`❌ Failed: ${failed} enrollments`);
        console.log(`${'='.repeat(60)}\n`);

        // Close connection
        await mongoose.connection.close();
        console.log('✅ Database connection closed');
    } catch (err) {
        console.error('❌ Migration failed:', err);
        process.exit(1);
    }
}

// Run migration
migrateEnrollments();
