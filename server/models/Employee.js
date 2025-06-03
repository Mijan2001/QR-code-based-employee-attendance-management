// const mongoose = require('mongoose');

// const timesheetSchema = new mongoose.Schema({
//     date: {
//         type: String,
//         required: true
//     },
//     day: {
//         type: String,
//         enum: ['MON', 'TUE', 'WED', 'THUR', 'FRI', 'SAT', 'SUN'],
//         required: true
//     },
//     checkIn: [
//         {
//             type: String,
//             default: ''
//         }
//     ],
//     checkOut: [
//         {
//             type: String,
//             default: ''
//         }
//     ],
//     lunch: {
//         type: String,
//         default: ''
//     },
//     hours: {
//         type: Number,
//         default: 0
//     },
//     weekend: {
//         type: String,
//         default: ''
//     },
//     ph: {
//         type: String,
//         default: ''
//     },
//     allow: {
//         type: Number,
//         default: 0
//     },
//     pl: {
//         type: Number,
//         default: 0
//     },
//     al: {
//         type: Number,
//         default: 0
//     },
//     comments: {
//         type: String,
//         default: ''
//     }
// });

// const employeeSchema = new mongoose.Schema({
//     name: {
//         type: String,
//         required: [true, 'Name is required'],
//         trim: true
//     },
//     employeeId: {
//         type: String,
//         required: [true, 'Employee ID is required'],
//         unique: true,
//         trim: true
//     },
//     email: {
//         type: String,
//         required: [true, 'Email is required'],
//         unique: true,
//         trim: true,
//         lowercase: true,
//         match: [
//             /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
//             'Please enter a valid email'
//         ]
//     },
//     timesheets: [timesheetSchema],
//     createdAt: {
//         type: Date,
//         default: Date.now
//     }
// });

// const Employee = mongoose.model('Employee', employeeSchema);
// module.exports = Employee;

const mongoose = require('mongoose');

// Timesheet Schema
const timesheetSchema = new mongoose.Schema(
    {
        date: {
            type: String,
            required: true
        },
        day: {
            type: String,
            enum: ['MON', 'TUE', 'WED', 'THUR', 'FRI', 'SAT', 'SUN'],
            required: true
        },
        checkIn: [
            {
                type: String,
                default: ''
            }
        ],
        checkOut: [
            {
                type: String,
                default: ''
            }
        ],
        lunch: {
            type: String,
            default: ''
        },
        weekend: {
            type: String,
            default: ''
        },
        // ph: {
        //     type: Number, // This will be overridden virtually if day === "SAT"
        //     default: 0
        // },
        allow: {
            type: Number,
            default: 0
        },
        pl: {
            type: Number,
            default: 0
        },
        al: {
            type: Number,
            default: 0
        },
        comments: {
            type: String,
            default: ''
        }
    },
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Utility function to convert HH:MM:SS to seconds
const parseTime = str => {
    const [h, m, s] = str.split(':').map(Number);
    return h * 3600 + m * 60 + s;
};

// ✅ Virtual: Calculate `hours`
timesheetSchema.virtual('hours').get(function () {
    const checkInArray = this.checkIn || [];
    const checkOutArray = this.checkOut || [];

    let totalSeconds = 0;

    for (let i = 0; i < checkInArray.length; i++) {
        const inTime = checkInArray[i];
        const outTime = checkOutArray[i];

        if (inTime && outTime) {
            totalSeconds += parseTime(outTime) - parseTime(inTime);
        } else if (inTime && (!outTime || outTime === '')) {
            totalSeconds += 36000; // 10 hours
        }
    }

    return parseFloat((totalSeconds / 3600).toFixed(2));
});

// ✅ Virtual: Calculate `ph` only if day === 'SAT'
timesheetSchema.virtual('ph').get(function () {
    if (this.day === 'SAT') {
        const checkInArray = this.checkIn || [];
        const checkOutArray = this.checkOut || [];

        let totalSeconds = 0;

        for (let i = 0; i < checkInArray.length; i++) {
            const inTime = checkInArray[i];
            const outTime = checkOutArray[i];

            if (inTime && outTime) {
                totalSeconds += parseTime(outTime) - parseTime(inTime);
            } else if (inTime && (!outTime || outTime === '')) {
                totalSeconds += 36000; // 10 hours
            }
        }

        return parseFloat((totalSeconds / 3600).toFixed(2)).toString();
    }

    // return this.ph; // fallback to actual stored value if not SAT
});

// Employee Schema
const employeeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    employeeId: {
        type: String,
        required: [true, 'Employee ID is required'],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please enter a valid email'
        ]
    },
    timesheets: [timesheetSchema],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Export Model
const Employee = mongoose.model('Employee', employeeSchema);
module.exports = Employee;
