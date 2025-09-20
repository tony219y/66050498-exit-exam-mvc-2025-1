/**
 * ========================================
 * CROWDFUNDING SYSTEM - CONTROLLER LAYER
 * ========================================
 * 
 * ไฟล์นี้ทำหน้าที่เป็น Controller Layer ตามแนวคิด MVC
 * มีหน้าที่จัดการการโต้ตอบของผู้ใช้ การ Routing และประสานงานระหว่าง Model และ View
 * 
 * ฟีเจอร์หลัก:
 * - การจัดการเส้นทาง (Routing) ด้วย Hash Navigation
 * - การยืนยันตัวตน (Authentication) แบบง่าย
 * - การจัดการการสนับสนุนโครงการ
 * - การประสานงานระหว่าง Model และ View
 */

import View from './view.js';
import { ProjectModel, ProjectWithStretchGoalsModel } from './model.js';
import { 
    getAllProjects, 
    getRewardTiersByProjectId, 
    getPledgesByProjectId, 
    getUserByUsername, 
    getUserById, 
    getStretchGoalsByProjectId 
} from './data.js';

/**
 * ========================================
 * CONTROLLER OBJECT - วัตถุจัดการการควบคุม
 * ========================================
 * 
 * ประกอบด้วยเมธอดต่างๆ สำหรับจัดการการทำงานของแอปพลิเคชัน
 * ใช้ Event Delegation และ Hash-based Routing
 */
const Controller = {
    // ตัวแปรเก็บข้อมูลผู้ใช้ปัจจุบัน
    currentUser: null,

    /**
     * ========================================
     * การเริ่มต้นแอปพลิเคชัน - APPLICATION INITIALIZATION
     * ========================================
     * 
     * ตั้งค่าเริ่มต้นของแอปพลิเคชัน
     * - ตรวจสอบสถานะการเข้าสู่ระบบจาก sessionStorage
     * - ตั้งค่า event listeners
     * - เริ่มต้น routing
     */
    init() {
        // ตรวจสอบผู้ใช้ที่เข้าสู่ระบบจาก sessionStorage
        const storedUserId = sessionStorage.getItem('currentUserId');
        if (storedUserId) {
            const user = getUserById(parseInt(storedUserId));
            if (user) {
                this.currentUser = user;
                View.updateUserDisplay(this.currentUser.username);
            }
        }

        // ตั้งค่า Hash Change Listener สำหรับการเปลี่ยนเส้นทาง
        window.addEventListener('hashchange', () => this.handleRoute());
        
        // ตั้งค่า Event Listeners เมื่อ DOM โหลดเสร็จ
        window.addEventListener('DOMContentLoaded', () => {
            // ตั้งค่า Event Listeners สำหรับลิงก์ใน Header
            this._setupHeaderEventListeners();
            
            // ตั้งค่า Event Delegation สำหรับปุ่มต่างๆ
            this._setupEventDelegation();
            
            // เริ่มต้นการจัดการเส้นทาง
            this.handleRoute();
        });
    },

    /**
     * ========================================
     * การตั้งค่า Event Listeners สำหรับ Header
     * ========================================
     * 
     * ตั้งค่า event listeners สำหรับลิงก์ใน header
     * - ลิงก์หน้าหลัก
     * - ลิงก์เข้าสู่ระบบ
     */
    _setupHeaderEventListeners() {
        // ลิงก์หน้าหลัก
        const homeLink = document.getElementById('home-link');
        if (homeLink) {
            homeLink.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '';
                this.showProjects();
            });
        }
        
        // ลิงก์เข้าสู่ระบบ
        const loginLink = document.getElementById('login-link');
        if (loginLink) {
            loginLink.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '#login';
                this.showLogin();
            });
        }
    },

    /**
     * ========================================
     * การตั้งค่า Event Delegation
     * ========================================
     * 
     * ใช้ Event Delegation เพื่อจัดการกับปุ่มต่างๆ ที่ถูกสร้างแบบ Dynamic
     * ทำให้ไม่ต้องตั้งค่า event listener สำหรับแต่ละปุ่มแยกกัน
     */
    _setupEventDelegation() {
        document.addEventListener('click', (e) => {
            // ปุ่มดูรายละเอียดโครงการ
            if (e.target.classList.contains('project-detail-btn')) {
                e.preventDefault();
                const projectId = e.target.getAttribute('data-project-id');
                window.location.hash = `#project/${projectId}`;
                this.showProjectDetail(projectId);
            }
            
            // ปุ่มสนับสนุนโครงการ
            if (e.target.classList.contains('pledge-btn')) {
                e.preventDefault();
                const projectId = e.target.getAttribute('data-project-id');
                const rewardTierId = e.target.getAttribute('data-reward-tier-id');
                const minAmount = e.target.getAttribute('data-min-amount');
                this.showPledgeForm(projectId, parseInt(rewardTierId), parseInt(minAmount));
            }
            
            // ปุ่มกลับไปหน้ารวมโครงการ
            if (e.target.classList.contains('back-to-projects-btn')) {
                e.preventDefault();
                window.location.hash = '';
                this.showProjects();
            }
            
            // ปุ่มยืนยันการสนับสนุน
            if (e.target.classList.contains('submit-pledge-btn')) {
                e.preventDefault();
                const projectId = e.target.getAttribute('data-project-id');
                const rewardTierId = e.target.getAttribute('data-reward-tier-id');
                const amount = document.getElementById('pledgeAmount').value;
                this.submitPledge(projectId, parseInt(rewardTierId), amount);
            }
            
            // ปุ่มยกเลิกการสนับสนุน
            if (e.target.classList.contains('cancel-pledge-btn')) {
                e.preventDefault();
                const projectId = e.target.getAttribute('data-project-id');
                this.showProjectDetail(projectId);
            }
            
            // ปุ่มเข้าสู่ระบบ
            if (e.target.classList.contains('login-btn')) {
                e.preventDefault();
                this.login();
            }
            
            // ลิงก์ออกจากระบบ
            if (e.target.classList.contains('logout-link')) {
                e.preventDefault();
                this.logout();
            }
            
            // ลิงก์เข้าสู่ระบบในส่วนแสดงสถานะผู้ใช้
            if (e.target.classList.contains('login-link')) {
                e.preventDefault();
                window.location.hash = '#login';
                this.showLogin();
            }
        });
    },

    /**
     * ========================================
     * การจัดการเส้นทาง - ROUTING
     * ========================================
     * 
     * จัดการเส้นทางตาม Hash URL
     * - #project/{id} - หน้ารายละเอียดโครงการ
     * - #login - หน้าเข้าสู่ระบบ
     * - อื่นๆ - หน้ารวมโครงการ
     */
    handleRoute() {
        const hash = window.location.hash;
        const app = document.getElementById('app');
        
        // ล้างเนื้อหาเก่าก่อนแสดงหน้าใหม่
        app.innerHTML = '';

        // ตรวจสอบเส้นทางและแสดงหน้าที่เหมาะสม
        if (hash.startsWith('#project/')) {
            // หน้ารายละเอียดโครงการ
            const projectId = hash.split('/')[1];
            this.showProjectDetail(projectId);
        } else if (hash === '#login') {
            // หน้าเข้าสู่ระบบ
            this.showLogin();
        } else {
            // หน้ารวมโครงการ (default)
            this.showProjects();
        }
        
        // อัปเดตการแสดงผลสถานะผู้ใช้
        View.updateUserDisplay(this.currentUser ? this.currentUser.username : null);
    },

    /**
     * ========================================
     * แสดงหน้ารวมโครงการ
     * ========================================
     * 
     * แสดงรายการโครงการทั้งหมด เรียงตามโครงการที่ใกล้หมดเวลาก่อน
     * ตามข้อกำหนด: เรียงลำดับตามโครงการที่ใกล้หมดเวลาก่อน
     */
    showProjects() {
        const projects = getAllProjects();
        document.getElementById("app").innerHTML = View.renderProjects(projects);
    },

    /**
     * ========================================
     * แสดงหน้ารายละเอียดโครงการ
     * ========================================
     * 
     * แสดงรายละเอียดโครงการ เป้าหมาย ความคืบหน้า (Progress Bar)
     * ตามข้อกำหนด: แสดงรายละเอียด, เป้าหมาย, ความคืบหน้า (Progress Bar)
     * 
     * @param {string} projectId - รหัสโครงการ
     */
    showProjectDetail(projectId) {
        try {
            // ตรวจสอบว่าควรใช้ Model แบบไหนตามการมี Stretch Goals
            const stretchGoals = getStretchGoalsByProjectId(projectId);
            let projectModel;
            
            if (stretchGoals && stretchGoals.length > 0) {
                // ใช้ ProjectWithStretchGoalsModel หากมี Stretch Goals
                projectModel = new ProjectWithStretchGoalsModel(projectId);
            } else {
                // ใช้ ProjectModel ปกติหากไม่มี Stretch Goals
                projectModel = new ProjectModel(projectId);
            }

            // ดึงข้อมูลที่จำเป็น
            const project = projectModel.getProjectDetails();
            const rewardTiers = getRewardTiersByProjectId(projectId);
            const pledges = getPledgesByProjectId(projectId);
            
            // เรียงการสนับสนุนตามเวลาล่าสุด
            const sortedPledges = pledges.sort((a, b) => 
                new Date(b.timestamp) - new Date(a.timestamp)
            );

            // ดึงข้อมูล Stretch Goals (ถ้ามี)
            const stretchGoalsData = projectModel instanceof ProjectWithStretchGoalsModel 
                                    ? projectModel.getStretchGoals() 
                                    : [];

            // แสดงหน้ารายละเอียดโครงการ
            document.getElementById("app").innerHTML = View.renderProjectDetail(
                project, 
                rewardTiers, 
                stretchGoalsData, 
                sortedPledges
            );
        } catch (error) {
            // แสดงข้อผิดพลาดหากไม่พบโครงการ
            document.getElementById("app").innerHTML = `
                <div class="text-red-600 p-4">
                    ข้อผิดพลาด: ${error.message}
                </div>
                <button class="mt-4 px-4 py-2 bg-gray-500 text-white rounded-lg back-to-projects-btn">
                    กลับไปหน้ารวมโครงการ
                </button>
            `;
        }
    },

    /**
     * ========================================
     * แสดงฟอร์มการสนับสนุน
     * ========================================
     * 
     * แสดงฟอร์มสำหรับการสนับสนุนโครงการ
     * ตรวจสอบการเข้าสู่ระบบก่อนแสดงฟอร์ม
     * 
     * @param {string} projectId - รหัสโครงการ
     * @param {number|null} rewardTierId - รหัสระดับรางวัล (ถ้ามี)
     * @param {number} minAmount - จำนวนเงินขั้นต่ำ
     */
    showPledgeForm(projectId, rewardTierId = null, minAmount = 1) {
        // ตรวจสอบการเข้าสู่ระบบ
        if (!this.currentUser) {
            alert("กรุณาเข้าสู่ระบบเพื่อสนับสนุนโครงการ");
            window.location.hash = '#login';
            return;
        }
        
        // แสดงฟอร์มการสนับสนุน
        document.getElementById("app").innerHTML = View.renderPledgeForm(
            projectId, 
            rewardTierId, 
            minAmount
        );
    },

    /**
     * ========================================
     * ดำเนินการสนับสนุนโครงการ
     * ========================================
     * 
     * ประมวลผลการสนับสนุนโครงการผ่าน Model Layer
     * ตรวจสอบความถูกต้องและดำเนินการตาม Business Rules
     * 
     * @param {string} projectId - รหัสโครงการ
     * @param {number|null} rewardTierId - รหัสระดับรางวัล (ถ้ามี)
     * @param {string|number} amount - จำนวนเงินที่สนับสนุน
     */
    async submitPledge(projectId, rewardTierId, amount) {
        // ตรวจสอบการเข้าสู่ระบบ
        if (!this.currentUser) {
            alert("โปรดเข้าสู่ระบบ");
            window.location.hash = '#login';
            return;
        }

        // ตรวจสอบความถูกต้องของจำนวนเงิน
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            alert("โปรดระบุจำนวนเงินที่ถูกต้อง");
            return;
        }

        try {
            // เลือก Model ที่เหมาะสมตามการมี Stretch Goals
            let projectModel;
            const stretchGoals = getStretchGoalsByProjectId(projectId);
            
            if (stretchGoals && stretchGoals.length > 0) {
                projectModel = new ProjectWithStretchGoalsModel(projectId);
            } else {
                projectModel = new ProjectModel(projectId);
            }
            
            // ดำเนินการสนับสนุนผ่าน Model
            const result = await projectModel.pledge(
                parsedAmount, 
                rewardTierId, 
                this.currentUser.id
            );

            // แสดงผลลัพธ์
            if (result.success) {
                alert(result.message);
            } else {
                alert(`การสนับสนุนล้มเหลว: ${result.message}`);
            }
            
            // รีเฟรชหน้ารายละเอียดโครงการ
            this.showProjectDetail(projectId);
        } catch (error) {
            alert(`เกิดข้อผิดพลาดในการสนับสนุน: ${error.message}`);
        }
    },

    /**
     * ========================================
     * แสดงหน้าเข้าสู่ระบบ
     * ========================================
     * 
     * แสดงฟอร์มเข้าสู่ระบบสำหรับการยืนยันตัวตน
     */
    showLogin() {
        document.getElementById('app').innerHTML = View.renderLogin();
    },

    /**
     * ========================================
     * การเข้าสู่ระบบ
     * ========================================
     * 
     * ตรวจสอบข้อมูลการเข้าสู่ระบบและตั้งค่าเซสชัน
     * ตามข้อกำหนด: ให้ทำแบบง่าย ๆ ได้ (เช่น ระบบ login เบื้องต้น หรือจำลองเซสชัน)
     */
    login() {
        // ดึงข้อมูลจากฟอร์ม
        const usernameInput = document.getElementById('username').value;
        const passwordInput = document.getElementById('password').value;
        const loginMessage = document.getElementById('login-message');

        // ค้นหาผู้ใช้ในฐานข้อมูล
        const user = getUserByUsername(usernameInput);

        // ตรวจสอบข้อมูลการเข้าสู่ระบบ
        if (user && user.password === passwordInput) {
            // เข้าสู่ระบบสำเร็จ
            this.currentUser = user;
            sessionStorage.setItem('currentUserId', user.id);
            View.updateUserDisplay(user.username);
            alert(`เข้าสู่ระบบสำเร็จในชื่อ ${user.username}`);
            window.location.hash = ''; // ไปที่หน้าหลัก
        } else {
            // เข้าสู่ระบบไม่สำเร็จ
            loginMessage.textContent = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
        }
    },

    /**
     * ========================================
     * การออกจากระบบ
     * ========================================
     * 
     * ล้างข้อมูลเซสชันและออกจากระบบ
     */
    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUserId');
        View.updateUserDisplay(null);
        alert("ออกจากระบบแล้ว");
        window.location.hash = ''; // ไปที่หน้าหลัก
    },

    /**
     * ========================================
     * ฟังก์ชันช่วยเหลือ - UTILITY FUNCTIONS
     * ========================================
     */

    /**
     * ดึงรหัสผู้ใช้ปัจจุบัน
     * @returns {number|null} รหัสผู้ใช้หรือ null หากไม่ได้เข้าสู่ระบบ
     */
    getCurrentUserId() {
        return this.currentUser ? this.currentUser.id : null;
    },

    /**
     * ดึงชื่อผู้ใช้ปัจจุบัน
     * @returns {string|null} ชื่อผู้ใช้หรือ null หากไม่ได้เข้าสู่ระบบ
     */
    getCurrentUsername() {
        return this.currentUser ? this.currentUser.username : null;
    }
};

// ========================================
// APPLICATION INITIALIZATION - การเริ่มต้นแอปพลิเคชัน
// ========================================
Controller.init();

// ========================================
// GLOBAL EXPORT - การส่งออกสู่ Global Scope
// ========================================
// ส่งออก Controller ไปยัง window object เพื่อให้สามารถเรียกใช้ได้จาก HTML
window.Controller = Controller;