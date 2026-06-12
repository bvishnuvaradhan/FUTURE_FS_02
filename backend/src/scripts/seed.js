import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';

dotenv.config();

const seedDatabase = async () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/leadflow';

  console.log(`Seeding database... Environment: ${process.env.NODE_ENV || 'development'}`);

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding.');

    // Clear existing data in development mode
    if (!isProduction) {
      console.log('Clearing existing database collections (development mode)...');
      await User.deleteMany({});
      await Lead.deleteMany({});
      await Activity.deleteMany({});
      console.log('Collections cleared.');
    }

    // Determine admin credentials
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@leadflow.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Verify User collection is empty or if admin already exists
    const adminExists = await User.findOne({ email: adminEmail });
    let adminUser;

    if (!adminExists) {
      adminUser = await User.create({
        name: 'LeadFlow Admin',
        email: adminEmail,
        password: adminPassword, // Hashed automatically by schema pre-save hook
        role: 'admin',
      });
      console.log(`Initial admin account created successfully: ${adminEmail}`);
    } else {
      adminUser = adminExists;
      console.log(`Admin account already exists: ${adminEmail}`);
    }

    // Only seed mock leads and timeline entries in development
    if (!isProduction) {
      console.log('Seeding mock leads and activity history...');

      // Dates helper
      const getPastDate = (daysAgo) => {
        const d = new Date();
        d.setDate(d.getDate() - daysAgo);
        return d;
      };

      const getFutureDate = (daysAhead) => {
        const d = new Date();
        d.setDate(d.getDate() + daysAhead);
        return d;
      };

      // Mock Lead Definitions
      const mockLeads = [
        {
          fullName: 'Sarah Jenkins',
          email: 'sarah.j@techstart.io',
          phone: '+1 (555) 019-2834',
          company: 'TechStart Solutions',
          source: 'Website',
          status: 'New',
          priority: 'High',
          followUpDate: getFutureDate(1),
          createdBy: adminUser._id,
          createdAt: getPastDate(15),
        },
        {
          fullName: 'Marcus Vance',
          email: 'm.vance@innovate.co',
          phone: '+1 (555) 014-9988',
          company: 'Innovate Corp',
          source: 'LinkedIn',
          status: 'Contacted',
          priority: 'High',
          followUpDate: getFutureDate(3),
          createdBy: adminUser._id,
          createdAt: getPastDate(12),
        },
        {
          fullName: 'Elena Rostova',
          email: 'elena@rostovamedia.com',
          phone: '+1 (555) 017-4411',
          company: 'Rostova Media',
          source: 'Referral',
          status: 'Converted',
          priority: 'Medium',
          followUpDate: null,
          createdBy: adminUser._id,
          createdAt: getPastDate(30),
        },
        {
          fullName: 'David Kojo',
          email: 'kojo@ghanafintech.org',
          phone: '+1 (555) 012-7766',
          company: 'Ghana Fintech Org',
          source: 'Email Campaign',
          status: 'Lost',
          priority: 'Low',
          followUpDate: null,
          createdBy: adminUser._id,
          createdAt: getPastDate(20),
        },
        {
          fullName: 'Clara Oswald',
          email: 'clara@tardisdesign.net',
          phone: '+1 (555) 015-8833',
          company: 'Tardis Creative',
          source: 'Instagram',
          status: 'New',
          priority: 'Medium',
          followUpDate: getFutureDate(2),
          createdBy: adminUser._id,
          createdAt: getPastDate(5),
        },
        {
          fullName: 'James Sterling',
          email: 'sterling@sterlingventures.com',
          phone: '+1 (555) 011-3322',
          company: 'Sterling Ventures',
          source: 'LinkedIn',
          status: 'Contacted',
          priority: 'High',
          followUpDate: getPastDate(1), // Past-due follow-up
          createdBy: adminUser._id,
          createdAt: getPastDate(8),
        },
        {
          fullName: 'Yuki Tanaka',
          email: 'tanaka@tokyosoft.jp',
          phone: '+81 (3) 5555-0101',
          company: 'Tokyo Software Ltd',
          source: 'Website',
          status: 'Converted',
          priority: 'High',
          followUpDate: null,
          createdBy: adminUser._id,
          createdAt: getPastDate(45),
        },
        {
          fullName: 'Sophia Martinez',
          email: 'sophia@martinezlegal.es',
          phone: '+34 (91) 555-0202',
          company: 'Martinez Legal Partners',
          source: 'Facebook',
          status: 'Contacted',
          priority: 'Low',
          followUpDate: getFutureDate(5),
          createdBy: adminUser._id,
          createdAt: getPastDate(3),
        }
      ];

      // Create leads and populate custom activities
      for (const leadData of mockLeads) {
        const lead = await Lead.create(leadData);

        // All leads start with a "Lead Created" event
        await Activity.create({
          leadId: lead._id,
          type: 'system',
          title: 'Lead Created',
          content: 'Lead added to the pipeline',
          createdBy: adminUser._id,
          createdAt: leadData.createdAt,
        });

        // Add additional activities based on statuses to simulate history
        if (lead.status === 'Contacted') {
          // Status change log
          await Activity.create({
            leadId: lead._id,
            type: 'status_change',
            title: 'Status Changed',
            content: 'New → Contacted',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24), // +1 day
          });

          // User Note log
          await Activity.create({
            leadId: lead._id,
            type: 'note',
            title: 'Note Added',
            content: 'Emailed and called the client. Left a voicemail introducing our agency.',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 25), // +1.04 days
          });
        }

        if (lead.status === 'Converted') {
          // New -> Contacted
          await Activity.create({
            leadId: lead._id,
            type: 'status_change',
            title: 'Status Changed',
            content: 'New → Contacted',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 2), // +2 days
          });

          // Note
          await Activity.create({
            leadId: lead._id,
            type: 'note',
            title: 'Note Added',
            content: 'Conducted demo presentation. Client loved the dashboard integration proposal.',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 3), // +3 days
          });

          // Contacted -> Converted
          await Activity.create({
            leadId: lead._id,
            type: 'status_change',
            title: 'Status Changed',
            content: 'Contacted → Converted',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 5), // +5 days
          });

          // System note
          await Activity.create({
            leadId: lead._id,
            type: 'system',
            title: 'Contract Signed',
            content: 'Converted lead. Initial deposit payment received.',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 5 + 1000), // +5 days and 1 sec
          });
        }

        if (lead.status === 'Lost') {
          // New -> Contacted
          await Activity.create({
            leadId: lead._id,
            type: 'status_change',
            title: 'Status Changed',
            content: 'New → Contacted',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24),
          });

          // Note
          await Activity.create({
            leadId: lead._id,
            type: 'note',
            title: 'Note Added',
            content: 'Client requested pricing details. Provided corporate enterprise tier details.',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 2),
          });

          // Contacted -> Lost
          await Activity.create({
            leadId: lead._id,
            type: 'status_change',
            title: 'Status Changed',
            content: 'Contacted → Lost',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 7),
          });

          // Note
          await Activity.create({
            leadId: lead._id,
            type: 'note',
            title: 'Note Added',
            content: 'Lost due to budget constraints. They chose a cheaper, lower-end local competitor.',
            createdBy: adminUser._id,
            createdAt: new Date(leadData.createdAt.getTime() + 1000 * 60 * 60 * 24 * 7 + 1000),
          });
        }
      }

      console.log('Seeded mock database data successfully.');
    }

    console.log('Database seeding process finished.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
