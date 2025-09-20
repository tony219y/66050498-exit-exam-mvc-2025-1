/**
 * ========================================
 * CROWDFUNDING SYSTEM - VIEW LAYER
 * ========================================
 * 
 * ไฟล์นี้ทำหน้าที่เป็น View Layer ตามแนวคิด MVC
 * ประกอบด้วย 2 หน้าจอหลักตามข้อกำหนด:
 * 1. หน้ารวมโครงการ - แสดงรายการโครงการ เรียงตามโครงการที่ใกล้หมดเวลาก่อน
 * 2. หน้ารายละเอียดโครงการ - แสดงรายละเอียด, เป้าหมาย, ความคืบหน้า (Progress Bar)
 * 
 * View มีหน้าที่จัดการการแสดงผล UI และการโต้ตอบกับผู้ใช้
 */

import { getProjectById, getRewardTierById } from './data.js';

/**
 * ========================================
 * VIEW OBJECT - วัตถุจัดการการแสดงผล
 * ========================================
 * 
 * ประกอบด้วยฟังก์ชันต่างๆ สำหรับการแสดงผลหน้าเว็บ
 * ใช้ Template Literals และ Tailwind CSS สำหรับการจัดแต่ง
 */
const View = {
    /**
     * ========================================
     * หน้ารวมโครงการ - PROJECTS LIST PAGE
     * ========================================
     * 
     * แสดงรายการโครงการทั้งหมด เรียงตามโครงการที่ใกล้หมดเวลาก่อน
     * ตามข้อกำหนด: เรียงลำดับตามโครงการที่ใกล้หมดเวลาก่อน
     * 
     * @param {Array} projects - รายการโครงการ
     * @returns {string} HTML สำหรับแสดงหน้ารวมโครงการ
     */
    renderProjects(projects) {
        return `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                ${projects.map(project => {
                    // คำนวณเปอร์เซ็นต์ความคืบหน้า (ไม่เกิน 100%)
                    const progress = Math.min(100, (project.currentPledged / project.mainFundingGoal) * 100).toFixed(2);
                    
                    // คำนวณจำนวนวันที่เหลือ (ปัดขึ้น)
                    const daysLeft = Math.ceil((new Date(project.endDate) - new Date()) / (1000 * 60 * 60 * 24));
                    
                    return `
                        <div class="border p-4 rounded-lg shadow bg-white project-card" data-project-id="${project.id}">
                            <h2 class="text-xl font-bold">${project.name}</h2>
                            <p class="text-sm text-gray-600">เป้าหมาย: ฿${project.mainFundingGoal.toLocaleString()}</p>
                            
                            <!-- Progress Bar -->
                            <div class="w-full bg-gray-200 rounded-full h-2.5 my-2">
                                <div class="bg-green-500 h-2.5 rounded-full" style="width: ${progress}%"></div>
                            </div>
                            
                            <p class="text-sm">ระดมได้แล้ว: ฿${project.currentPledged.toLocaleString()} (${progress}%)</p>
                            <p class="text-sm text-red-500">เหลือเวลา: ${daysLeft > 0 ? `${daysLeft} วัน` : 'หมดเวลาแล้ว'}</p>
                            
                            <!-- ปุ่มดูรายละเอียด -->
                            <button data-project-id="${project.id}" class="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg project-detail-btn">
                                ดูรายละเอียด
                            </button>
                        </div>`;
                }).join('')}
            </div>`;
    },

    /**
     * ========================================
     * หน้ารายละเอียดโครงการ - PROJECT DETAIL PAGE
     * ========================================
     * 
     * แสดงรายละเอียดโครงการ เป้าหมาย ความคืบหน้า (Progress Bar)
     * ตามข้อกำหนด: แสดงรายละเอียด, เป้าหมาย, ความคืบหน้า (Progress Bar)
     * 
     * @param {Object} project - ข้อมูลโครงการ
     * @param {Array} rewardTiers - รายการระดับรางวัล
     * @param {Array} stretchGoals - รายการเป้าหมายย่อย (ถ้ามี)
     * @param {Array} pledges - รายการการสนับสนุนล่าสุด
     * @returns {string} HTML สำหรับแสดงหน้ารายละเอียดโครงการ
     */
    renderProjectDetail(project, rewardTiers, stretchGoals, pledges) {
        // คำนวณเปอร์เซ็นต์ความคืบหน้าและจำนวนวันที่เหลือ
        const progress = Math.min(100, (project.currentPledged / project.mainFundingGoal) * 100).toFixed(2);
        const daysLeft = Math.ceil((new Date(project.endDate) - new Date()) / (1000 * 60 * 60 * 24));

        // สร้าง HTML สำหรับ Stretch Goals (ถ้ามี)
        let stretchGoalsHtml = '';
        if (stretchGoals && stretchGoals.length > 0) {
            // แยกเป้าหมายที่ปลดล็อกแล้วและยังไม่ปลดล็อก
            const unlockedGoals = stretchGoals.filter(sg => project.currentPledged >= sg.threshold);
            const upcomingGoals = stretchGoals.filter(sg => project.currentPledged < sg.threshold)
                .sort((a, b) => a.threshold - b.threshold);

            stretchGoalsHtml = `
                <h3 class="text-xl font-bold mt-4 mb-2">เป้าหมายย่อยเพิ่มเติม (Stretch Goals)</h3>
                <ul class="list-disc list-inside mb-4">
                    ${unlockedGoals.map(sg => 
                        `<li class="text-green-600">
                            <b>ปลดล็อคแล้ว:</b> ฿${sg.threshold.toLocaleString()} - ${sg.description}
                        </li>`
                    ).join('')}
                    ${upcomingGoals.map(sg => 
                        `<li class="text-gray-600">
                            ยังไม่ปลดล็อค: ฿${sg.threshold.toLocaleString()} - ${sg.description}
                        </li>`
                    ).join('')}
                </ul>
            `;
        }

        return `
            <div class="p-4 bg-white rounded-lg shadow">
                <!-- ส่วนหัวโครงการ -->
                <h2 class="text-2xl font-bold mb-2">${project.name}</h2>
                <p class="text-md text-gray-700 mb-2">หมวดหมู่: ${project.category}</p>
                
                <!-- ข้อมูลการระดมทุน -->
                <p class="text-lg">เป้าหมายหลัก: <b>฿${project.mainFundingGoal.toLocaleString()}</b></p>
                <p class="text-lg">ระดมได้แล้ว: <b>฿${project.currentPledged.toLocaleString()}</b></p>
                
                <!-- Progress Bar หลัก -->
                <div class="w-full bg-gray-200 rounded-full h-4 my-2">
                    <div class="bg-green-500 h-4 rounded-full text-xs text-white text-center p-0.5" style="width: ${progress}%">
                        ${progress}%
                    </div>
                </div>
                
                <!-- ข้อมูลเวลาและสถิติ -->
                <p class="text-md text-red-500">
                    วันสิ้นสุด: ${new Date(project.endDate).toLocaleDateString()} 
                    (${daysLeft > 0 ? `${daysLeft} วัน` : 'หมดเวลาแล้ว'})
                </p>
                <p class="text-md text-gray-500">
                    จำนวนครั้งที่ถูกปฏิเสธ: ${project.rejectedPledges}
                </p>

                <!-- ส่วน Stretch Goals (ถ้ามี) -->
                ${stretchGoalsHtml}

                <!-- ส่วนระดับรางวัล -->
                <h3 class="text-xl font-bold mt-4 mb-2">ระดับรางวัล (Reward Tiers)</h3>
                <ul class="mt-2 space-y-2 mb-4">
                    ${rewardTiers.map(rewardTier => `
                        <li class="border p-3 rounded-lg flex justify-between items-center bg-gray-50">
                            <div>
                                <p class="font-semibold">${rewardTier.name} (฿${rewardTier.minAmount.toLocaleString()})</p>
                                <p class="text-sm text-gray-600">
                                    โควต้าคงเหลือ: ${rewardTier.remaining > 0 ? rewardTier.remaining : 'หมดแล้ว'}
                                </p>
                            </div>
                            <button 
                                data-project-id="${project.id}" 
                                data-reward-tier-id="${rewardTier.id}" 
                                data-min-amount="${rewardTier.minAmount}"
                                class="px-3 py-1 bg-green-600 text-white rounded-lg pledge-btn ${rewardTier.remaining <= 0 || daysLeft <= 0 ? 'opacity-50 cursor-not-allowed' : ''}" 
                                ${rewardTier.remaining <= 0 || daysLeft <= 0 ? 'disabled' : ''}>
                                สนับสนุน
                            </button>
                        </li>`
                    ).join('')}
                </ul>

                <!-- ส่วนการสนับสนุนล่าสุด -->
                <h3 class="text-xl font-bold mt-4 mb-2">การสนับสนุนล่าสุด</h3>
                <ul class="mt-2 space-y-1 mb-4">
                    ${pledges.length > 0 ? pledges.map(pledge => `
                        <li class="text-sm text-gray-700">
                            ผู้ใช้ ${pledge.backerId} สนับสนุน ฿${pledge.amount.toLocaleString()} 
                            ${pledge.rewardTierId ? `(รางวัล ${pledge.rewardTierId})` : ''} 
                            เมื่อ ${new Date(pledge.timestamp).toLocaleString()}
                        </li>
                    `).join('') : '<li class="text-gray-500">ยังไม่มีการสนับสนุน</li>'}
                </ul>

                <!-- ปุ่มกลับ -->
                <button class="mt-4 px-4 py-2 bg-gray-500 text-white rounded-lg back-to-projects-btn">
                    กลับไปหน้ารวมโครงการ
                </button>
            </div>`;
    },

    /**
     * ========================================
     * ฟอร์มการสนับสนุน - PLEDGE FORM
     * ========================================
     * 
     * แสดงฟอร์มสำหรับการสนับสนุนโครงการ
     * ตรวจสอบการเข้าสู่ระบบก่อนแสดงฟอร์ม
     * 
     * @param {string} projectId - รหัสโครงการ
     * @param {number|null} rewardTierId - รหัสระดับรางวัล (ถ้ามี)
     * @param {number} minAmount - จำนวนเงินขั้นต่ำ
     * @returns {string} HTML สำหรับฟอร์มการสนับสนุน
     */
    renderPledgeForm(projectId, rewardTierId = null, minAmount = 1) {
        // ตรวจสอบการเข้าสู่ระบบ
        const currentUserId = Controller.getCurrentUserId();
        if (!currentUserId) {
            return `<div class="text-red-500">โปรดเข้าสู่ระบบเพื่อสนับสนุนโครงการนี้</div>`;
        }

        // ดึงข้อมูลโครงการและระดับรางวัล
        const project = getProjectById(projectId);
        const rewardTier = rewardTierId ? getRewardTierById(rewardTierId) : null;

        return `
            <div class="p-4 bg-white rounded-lg shadow">
                <h2 class="text-2xl font-bold mb-4">สนับสนุนโครงการ</h2>
                
                <!-- ข้อมูลโครงการ -->
                <p class="mb-2">คุณกำลังสนับสนุนโครงการ: <b>${project.name}</b></p>
                
                <!-- ข้อมูลระดับรางวัล -->
                ${rewardTier ? 
                    `<p class="mb-2">สำหรับรางวัล: <b>${rewardTier.name}</b> (ขั้นต่ำ ฿${minAmount.toLocaleString()})</p>` : 
                    '<p class="mb-2">ไม่มีรางวัล</p>'
                }
                
                <!-- ฟอร์มกรอกจำนวนเงิน -->
                <div class="mb-4">
                    <label for="pledgeAmount" class="block text-sm font-medium text-gray-700">
                        จำนวนเงินที่สนับสนุน:
                    </label>
                    <input 
                        type="number" 
                        id="pledgeAmount" 
                        min="${minAmount}" 
                        value="${minAmount}" 
                        class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" 
                        required>
                </div>
                
                <!-- ปุ่มดำเนินการ -->
                <button 
                    data-project-id="${projectId}"
                    data-reward-tier-id="${rewardTierId}"
                    class="px-4 py-2 bg-green-600 text-white rounded-lg mr-2 submit-pledge-btn">
                    ยืนยันการสนับสนุน
                </button>
                <button 
                    data-project-id="${projectId}" 
                    class="px-4 py-2 bg-gray-500 text-white rounded-lg cancel-pledge-btn">
                    ยกเลิก
                </button>
            </div>
        `;
    },

    /**
     * ========================================
     * หน้าเข้าสู่ระบบ - LOGIN PAGE
     * ========================================
     * 
     * แสดงฟอร์มเข้าสู่ระบบสำหรับการยืนยันตัวตน
     * ตามข้อกำหนด: ให้ทำแบบง่าย ๆ ได้ (เช่น ระบบ login เบื้องต้น หรือจำลองเซสชัน)
     * 
     * @returns {string} HTML สำหรับหน้าเข้าสู่ระบบ
     */
    renderLogin() {
        return `
            <div class="login-container p-4 bg-white rounded-lg shadow max-w-sm mx-auto mt-10">
                <h2 class="text-2xl font-bold mb-4">เข้าสู่ระบบ</h2>
                
                <!-- ฟิลด์ชื่อผู้ใช้ -->
                <div class="mb-4">
                    <label for="username" class="block text-sm font-medium text-gray-700">
                        ชื่อผู้ใช้:
                    </label>
                    <input 
                        type="text" 
                        id="username" 
                        class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" 
                        value="Alice" 
                        required>
                </div>
                
                <!-- ฟิลด์รหัสผ่าน -->
                <div class="mb-4">
                    <label for="password" class="block text-sm font-medium text-gray-700">
                        รหัสผ่าน:
                    </label>
                    <input 
                        type="password" 
                        id="password" 
                        class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" 
                        value="pass1" 
                        required>
                </div>
                
                <!-- ปุ่มเข้าสู่ระบบ -->
                <button class="px-4 py-2 bg-blue-600 text-white rounded-lg w-full login-btn">
                    เข้าสู่ระบบ
                </button>
                
                <!-- ข้อความแสดงผล -->
                <div id="login-message" class="mt-3 text-red-500"></div>
            </div>
        `;
    },

    /**
     * ========================================
     * อัปเดตการแสดงผลสถานะผู้ใช้
     * ========================================
     * 
     * อัปเดตส่วนแสดงผลสถานะการเข้าสู่ระบบใน header
     * 
     * @param {string|null} username - ชื่อผู้ใช้ (null หากไม่ได้เข้าสู่ระบบ)
     */
    updateUserDisplay(username) {
        const userDisplay = document.getElementById('user-display');
        if (userDisplay) {
            if (username) {
                // แสดงสถานะเข้าสู่ระบบ
                userDisplay.innerHTML = `
                    เข้าสู่ระบบในชื่อ: <b>${username}</b> 
                    (<a href="#logout" class="text-blue-500 logout-link">ออกจากระบบ</a>)
                `;
            } else {
                // แสดงลิงก์เข้าสู่ระบบ
                userDisplay.innerHTML = `
                    <a href="#login" class="text-blue-500 login-link">เข้าสู่ระบบ</a>
                `;
            }
        }
    }
};

// ========================================
// EXPORT - การส่งออก
// ========================================
export default View;