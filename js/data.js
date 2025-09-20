/**
 * ========================================
 * CROWDFUNDING SYSTEM - DATA LAYER
 * ========================================
 * 
 * ไฟล์นี้ทำหน้าที่เป็น Mock Database สำหรับระบบระดมทุน
 * ประกอบด้วย 5 ตารางหลักตามข้อกำหนด:
 * 1. Users - ข้อมูลผู้ใช้
 * 2. Projects - ข้อมูลโครงการ
 * 3. RewardTiers - ระดับรางวัล
 * 4. StretchGoals - เป้าหมายย่อย
 * 5. Pledges - การสนับสนุน
 */

// ========================================
// 1. USERS TABLE - ตารางผู้ใช้
// ========================================
// เก็บข้อมูลผู้ใช้ที่สามารถเข้าสู่ระบบและสนับสนุนโครงการได้
const users = [
    { id: 1, username: "Alice", password: "pass1" },
    { id: 2, username: "Bob", password: "pass2" },
    { id: 3, username: "Charlie", password: "pass3" },
    { id: 4, username: "David", password: "pass4" },
    { id: 5, username: "Eve", password: "pass5" },
    { id: 6, username: "Frank", password: "pass6" },
    { id: 7, username: "Grace", password: "pass7" },
    { id: 8, username: "Heidi", password: "pass8" },
    { id: 9, username: "Ivan", password: "pass9" },
    { id: 10, username: "Judy", password: "pass10" }
];

// ========================================
// 2. PROJECTS TABLE - ตารางโครงการ
// ========================================
// เก็บข้อมูลโครงการหลักตามข้อกำหนด:
// - id: รหัสโครงการ 8 หลัก (ตัวแรกไม่ใช่ 0)
// - name: ชื่อโครงการ
// - category: หมวดหมู่ (Technology, Fashion, Community, Education, Environment)
// - mainFundingGoal: เป้าหมายยอดระดมทุนหลัก (> 0)
// - currentPledged: ยอดที่ระดมได้ปัจจุบัน (เริ่มที่ 0)
// - endDate: วันสิ้นสุดโครงการ (Deadline)
// - rejectedPledges: จำนวนครั้งที่ถูกปฏิเสธ
const projects = [
    {
        id: "12345678",
        name: "Smart Water Bottle",
        category: "Technology",
        mainFundingGoal: 5000,
        currentPledged: 3200,
        endDate: "2025-09-30",
        rejectedPledges: 0
    },
    {
        id: "87654321",
        name: "Eco-Friendly Backpack",
        category: "Fashion",
        mainFundingGoal: 10000,
        currentPledged: 8700,
        endDate: "2025-10-15",
        rejectedPledges: 0
    },
    {
        id: "11223344",
        name: "Community Garden",
        category: "Community",
        mainFundingGoal: 2000,
        currentPledged: 1500,
        endDate: "2025-10-05",
        rejectedPledges: 0
    },
    {
        id: "55667788",
        name: "AI-Powered Translator",
        category: "Technology",
        mainFundingGoal: 15000,
        currentPledged: 12000,
        endDate: "2025-11-20",
        rejectedPledges: 0
    },
    {
        id: "99001122",
        name: "Handmade Jewelry Collection",
        category: "Fashion",
        mainFundingGoal: 3000,
        currentPledged: 3100,
        endDate: "2025-09-25",
        rejectedPledges: 0
    },
    {
        id: "33445566",
        name: "Local Food Festival",
        category: "Community",
        mainFundingGoal: 7000,
        currentPledged: 6500,
        endDate: "2025-10-10",
        rejectedPledges: 0
    },
    {
        id: "77889900",
        name: "Robotics Workshop for Kids",
        category: "Education",
        mainFundingGoal: 6000,
        currentPledged: 5800,
        endDate: "2025-11-01",
        rejectedPledges: 0
    },
    {
        id: "22114433",
        name: "Sustainable Urban Farm",
        category: "Environment",
        mainFundingGoal: 12000,
        currentPledged: 11000,
        endDate: "2025-12-01",
        rejectedPledges: 0
    }
];

// ========================================
// 3. REWARD TIERS TABLE - ตารางระดับรางวัล
// ========================================
// เก็บข้อมูลระดับรางวัลตามข้อกำหนด:
// - id: รหัสระดับรางวัล
// - projectId: ความสัมพันธ์กับ Project (Foreign Key)
// - name: ชื่อรางวัล
// - minAmount: ยอดขั้นต่ำต่อการสนับสนุน
// - quota: จำนวนคงเหลือ/โควตา
// - remaining: จำนวนที่เหลืออยู่
const rewardTiers = [
    { id: 1, projectId: "12345678", name: "Sticker Pack", minAmount: 10, quota: 100, remaining: 80 },
    { id: 2, projectId: "12345678", name: "Bottle + App Access", minAmount: 50, quota: 50, remaining: 40 },
    { id: 3, projectId: "87654321", name: "Thank You Note", minAmount: 5, quota: 200, remaining: 150 },
    { id: 4, projectId: "87654321", name: "Backpack", minAmount: 60, quota: 100, remaining: 90 },
    { id: 5, projectId: "11223344", name: "Seed Packet", minAmount: 10, quota: 100, remaining: 95 },
    { id: 6, projectId: "11223344", name: "Garden Tour", minAmount: 30, quota: 20, remaining: 18 },
    { id: 7, projectId: "55667788", name: "Early Access Beta", minAmount: 25, quota: 50, remaining: 45 },
    { id: 8, projectId: "55667788", name: "Lifetime Premium", minAmount: 100, quota: 10, remaining: 8 },
    { id: 9, projectId: "99001122", name: "Earrings", minAmount: 20, quota: 30, remaining: 25 },
    { id: 10, projectId: "99001122", name: "Necklace", minAmount: 50, quota: 15, remaining: 12 },
    { id: 11, projectId: "33445566", name: "Food Voucher", minAmount: 15, quota: 80, remaining: 70 },
    { id: 12, projectId: "33445566", name: "VIP Pass", minAmount: 75, quota: 10, remaining: 9 },
    { id: 13, projectId: "77889900", name: "Workshop Kit", minAmount: 40, quota: 60, remaining: 55 },
    { id: 14, projectId: "77889900", name: "Mentor Session", minAmount: 120, quota: 5, remaining: 4 },
    { id: 15, projectId: "22114433", name: "Produce Box", minAmount: 30, quota: 40, remaining: 35 },
    { id: 16, projectId: "22114433", name: "Farm Visit", minAmount: 80, quota: 10, remaining: 9 }
];

// ========================================
// 4. STRETCH GOALS TABLE - ตารางเป้าหมายย่อย/เพิ่มเติม
// ========================================
// เก็บข้อมูลเป้าหมายย่อยตามข้อกำหนด:
// - id: รหัสเป้าหมายย่อย
// - projectId: ความสัมพันธ์กับ Project (Foreign Key)
// - threshold: ยอดขั้นต่ำที่ต้องถึงเพื่อปลดล็อก (เช่น 150% ของเป้าหมายหลัก)
// - description: คำอธิบายสิ่งที่จะได้เพิ่ม
const stretchGoals = [
    { id: 1, projectId: "12345678", threshold: 7500, description: "เพิ่มสีใหม่สำหรับขวดน้ำอัจฉริยะ" },
    { id: 2, projectId: "12345678", threshold: 10000, description: "เพิ่มคุณสมบัติการติดตามอุณหภูมิ" },
    { id: 3, projectId: "87654321", threshold: 15000, description: "เพิ่มช่องใส่แล็ปท็อปบุนวม" },
    { id: 4, projectId: "11223344", threshold: 3000, description: "จัดเวิร์คช็อปการทำสวนเพิ่มเติม" },
    { id: 5, projectId: "11223344", threshold: 4000, description: "ขยายขนาดสวนชุมชน" },
    { id: 6, projectId: "55667788", threshold: 20000, description: "รองรับภาษาเพิ่มเติม" },
    { id: 7, projectId: "55667788", threshold: 25000, description: "พัฒนาโหมดออฟไลน์" },
    { id: 8, projectId: "99001122", threshold: 4000, description: "เพิ่มคอลเลคชั่นเครื่องประดับเงิน" },
    { id: 9, projectId: "33445566", threshold: 10000, description: "เพิ่มวันเทศกาลอาหาร" }
];

// ========================================
// 5. PLEDGES TABLE - ตารางการสนับสนุน
// ========================================
// เก็บข้อมูลการสนับสนุนตามข้อกำหนด:
// - projectId: โครงการที่สนับสนุน (Foreign Key)
// - backerId: ผู้ใช้ที่สนับสนุน (Foreign Key)
// - amount: จำนวนเงินที่สนับสนุน
// - rewardTierId: ระดับรางวัลที่เลือก (ถ้ามี) (Foreign Key)
// - timestamp: เวลา
// - status: สถานะ (accepted/rejected)
const pledges = [
    { projectId: "12345678", backerId: 2, amount: 20, rewardTierId: 1, timestamp: "2025-09-20T10:00:00Z", status: "accepted" },
    { projectId: "12345678", backerId: 1, amount: 5, rewardTierId: null, timestamp: "2025-09-20T10:05:00Z", status: "rejected" },
    { projectId: "87654321", backerId: 3, amount: 60, rewardTierId: 4, timestamp: "2025-09-19T14:30:00Z", status: "accepted" },
    { projectId: "11223344", backerId: 4, amount: 10, rewardTierId: 5, timestamp: "2025-09-18T09:00:00Z", status: "accepted" },
    { projectId: "55667788", backerId: 5, amount: 25, rewardTierId: 7, timestamp: "2025-09-17T11:20:00Z", status: "accepted" },
    { projectId: "99001122", backerId: 6, amount: 50, rewardTierId: 10, timestamp: "2025-09-16T16:00:00Z", status: "accepted" },
    { projectId: "33445566", backerId: 7, amount: 15, rewardTierId: 11, timestamp: "2025-09-15T08:00:00Z", status: "accepted" },
    { projectId: "77889900", backerId: 8, amount: 40, rewardTierId: 13, timestamp: "2025-09-14T13:00:00Z", status: "accepted" },
    { projectId: "22114433", backerId: 9, amount: 30, rewardTierId: 15, timestamp: "2025-09-13T10:00:00Z", status: "accepted" },
    { projectId: "12345678", backerId: 10, amount: 100, rewardTierId: 2, timestamp: "2025-09-20T11:00:00Z", status: "accepted" },
    { projectId: "12345678", backerId: 3, amount: 200, rewardTierId: null, timestamp: "2025-09-20T11:10:00Z", status: "accepted" },
    { projectId: "87654321", backerId: 4, amount: 10, rewardTierId: null, timestamp: "2025-09-20T11:15:00Z", status: "rejected" },
    { projectId: "11223344", backerId: 5, amount: 5, rewardTierId: null, timestamp: "2025-09-20T11:20:00Z", status: "rejected" },
    { projectId: "55667788", backerId: 6, amount: 100, rewardTierId: 8, timestamp: "2025-09-20T11:25:00Z", status: "accepted" },
    { projectId: "99001122", backerId: 7, amount: 10, rewardTierId: null, timestamp: "2025-09-20T11:30:00Z", status: "rejected" }
];

// ========================================
// UTILITY FUNCTIONS - ฟังก์ชันช่วยเหลือ
// ========================================

/**
 * สร้างรหัสโครงการ 8 หลัก โดยตัวเลขตัวแรกไม่ใช่ 0
 * @param {number} length - ความยาวของรหัส (default: 8)
 * @returns {string} รหัสโครงการ
 */
function generateId(length = 8) {
    let result = '';
    const characters = '0123456789';
    const charactersLength = characters.length;
    
    do {
        result = '';
        for (let i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
    } while (result.startsWith('0')); // ตรวจสอบให้แน่ใจว่าตัวแรกไม่ใช่ 0
    
    return result;
}

// ========================================
// DATABASE OBJECT - วัตถุฐานข้อมูล
// ========================================
// รวมทุกตารางไว้ในวัตถุเดียวเพื่อความสะดวกในการจัดการ
const db = {
    users,
    projects,
    rewardTiers,
    stretchGoals,
    pledges
};

// ========================================
// DATA ACCESS FUNCTIONS - ฟังก์ชันเข้าถึงข้อมูล
// ========================================

/**
 * ดึงข้อมูลโครงการทั้งหมด เรียงตามวันที่ใกล้หมดเวลาก่อน
 * @returns {Array} รายการโครงการที่เรียงตามวันที่สิ้นสุด
 */
export const getAllProjects = () => db.projects.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));

/**
 * ดึงข้อมูลโครงการตามรหัสโครงการ
 * @param {string} id - รหัสโครงการ
 * @returns {Object|null} ข้อมูลโครงการหรือ null หากไม่พบ
 */
export const getProjectById = (id) => db.projects.find(p => p.id === id);

/**
 * ดึงข้อมูลระดับรางวัลตามรหัสโครงการ
 * @param {string} projectId - รหัสโครงการ
 * @returns {Array} รายการระดับรางวัลของโครงการ
 */
export const getRewardTiersByProjectId = (projectId) => db.rewardTiers.filter(rt => rt.projectId === projectId);

/**
 * ดึงข้อมูลระดับรางวัลตามรหัสระดับรางวัล
 * @param {number} id - รหัสระดับรางวัล
 * @returns {Object|null} ข้อมูลระดับรางวัลหรือ null หากไม่พบ
 */
export const getRewardTierById = (id) => db.rewardTiers.find(rt => rt.id === id);

/**
 * ดึงข้อมูลเป้าหมายย่อยตามรหัสโครงการ
 * @param {string} projectId - รหัสโครงการ
 * @returns {Array} รายการเป้าหมายย่อยของโครงการ
 */
export const getStretchGoalsByProjectId = (projectId) => db.stretchGoals.filter(sg => sg.projectId === projectId);

/**
 * ดึงข้อมูลผู้ใช้ทั้งหมด
 * @returns {Array} รายการผู้ใช้ทั้งหมด
 */
export const getAllUsers = () => db.users;

/**
 * ดึงข้อมูลผู้ใช้ตามรหัสผู้ใช้
 * @param {number} id - รหัสผู้ใช้
 * @returns {Object|null} ข้อมูลผู้ใช้หรือ null หากไม่พบ
 */
export const getUserById = (id) => db.users.find(u => u.id === id);

/**
 * ดึงข้อมูลผู้ใช้ตามชื่อผู้ใช้
 * @param {string} username - ชื่อผู้ใช้
 * @returns {Object|null} ข้อมูลผู้ใช้หรือ null หากไม่พบ
 */
export const getUserByUsername = (username) => db.users.find(u => u.username === username);

/**
 * ดึงข้อมูลการสนับสนุนตามรหัสโครงการ
 * @param {string} projectId - รหัสโครงการ
 * @returns {Array} รายการการสนับสนุนของโครงการ
 */
export const getPledgesByProjectId = (projectId) => db.pledges.filter(p => p.projectId === projectId);

// ========================================
// DATA MUTATION FUNCTIONS - ฟังก์ชันแก้ไขข้อมูล
// ========================================

/**
 * เพิ่มการสนับสนุนใหม่
 * @param {Object} newPledge - ข้อมูลการสนับสนุนใหม่
 */
export const addPledge = (newPledge) => {
    db.pledges.push(newPledge);
    // ในแอปจริงจะต้องบันทึกข้อมูลลง storage
};

/**
 * อัปเดตข้อมูลโครงการ
 * @param {Object} updatedProject - ข้อมูลโครงการที่อัปเดตแล้ว
 */
export const updateProject = (updatedProject) => {
    const index = db.projects.findIndex(p => p.id === updatedProject.id);
    if (index !== -1) {
        db.projects[index] = updatedProject;
    }
};

/**
 * อัปเดตข้อมูลระดับรางวัล
 * @param {Object} updatedRewardTier - ข้อมูลระดับรางวัลที่อัปเดตแล้ว
 */
export const updateRewardTier = (updatedRewardTier) => {
    const index = db.rewardTiers.findIndex(rt => rt.id === updatedRewardTier.id);
    if (index !== -1) {
        db.rewardTiers[index] = updatedRewardTier;
    }
};

// ========================================
// EXPORT - การส่งออก
// ========================================
export default db;