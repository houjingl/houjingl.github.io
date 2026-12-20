const content={
  'About':'关于我','Experience':'工作经历','Education':'教育背景','Projects':'项目','Skills':'技能',
  'Hi there, I’m Jerry. I study electrical and computer engineering at the University of Toronto. I work on ASIC design verification at Astera Labs and lead the Robosoccer embedded team at U of T.':'你好，我是 Jerry。我在多伦多大学学习电气与计算机工程，在 Astera Labs 从事 ASIC 设计验证，并担任多伦多大学机器人足球嵌入式团队负责人。',
  'Design Verification Engineer · Internship':'设计验证工程师 · 实习',
  'I work on ASIC design verification at the Toronto Design Center in Markham, Ontario.':'我在安大略省万锦市的多伦多设计中心从事 ASIC 设计验证。',
  'University of Toronto Robotics Association':'多伦多大学机器人协会',
  'Robosoccer Embedded Team Lead':'机器人足球嵌入式团队负责人',
  'I led the development of a motor control prototype that connects five STM32F446 microcontrollers over a CAN bus. The design targets a 300 Hz update rate per motor.':'我带队开发了电机控制原型，通过 CAN 总线连接五颗 STM32F446 微控制器，目标是让每台电机的更新频率达到 300 Hz。',
  'Robosoccer Embedded Team Member':'机器人足球嵌入式团队成员',
  'I developed STM32 firmware to collect servo motor telemetry and inertial sensor data. At RoboCup 2025, I supported the team’s electronics and firmware during competition.':'我开发了 STM32 固件，用于采集伺服电机遥测信息和惯性传感器数据，并在 2025 年 RoboCup 比赛期间为团队提供电子和固件支持。',
  'University of Toronto':'多伦多大学',
  'Research Assistant · X-Lab':'研究助理 · X-Lab',
  'I helped prototype a 2.6 Gbps two-channel time-interleaved ADC calibrator using Verilog and a Zynq UltraScale+ MPSoC. I also deployed lwIP on the Zynq processing system for Gigabit Ethernet transmission.':'我使用 Verilog 和 Zynq UltraScale+ MPSoC 参与开发了 2.6 Gbps 双通道时间交织 ADC 校准器原型，并在 Zynq 处理系统上部署 lwIP，实现千兆以太网传输。',
  'Product Test Engineer · Internship':'产品测试工程师 · 实习',
  'I tested low-dropout voltage regulators on evaluation boards in Shanghai. I measured dropout voltage, current draw, line and load regulation, and power supply rejection, then documented the results in test reports.':'我在上海使用评估板测试低压差稳压器，测量压差、工作电流、线性调整率、负载调整率和电源抑制能力，撰写测试报告。',
  'Bachelor of Applied Science (BASc)':'应用科学学士（BASc）',
  'Electrical and Computer Engineering':'电气与计算机工程',
  'Shanghai United International School':'上海协和双语学校',
  'High School Diploma':'高中毕业文凭',
  'Tiny RISC-V microcontroller':'微型 RISC-V 微控制器',
  'ADC calibration research':'ADC 校准研究',
  'Graphical rangefinder':'图形化测距仪',
  'Ultrasonic rangefinder':'超声波测距仪'
}
export function prepareLanguage(){
 const entries=[]
 const add=(node,cn)=>entries.push([node,node.textContent,cn])
 document.querySelectorAll('[data-cn]').forEach(el=>add(el,el.dataset.cn))
 const nodes=document.createTreeWalker(document.querySelector('#profile'),NodeFilter.SHOW_TEXT)
 while(nodes.nextNode()){
  const text=nodes.currentNode.textContent.trim(),host=nodes.currentNode.parentElement
  if(Object.hasOwn(content,text))add(nodes.currentNode,content[text]+' ')
  else if(host.tagName==='TIME'){
   const [year,month]=host.dateTime.split('-')
   add(nodes.currentNode,year+'年'+(month?Number(month)+'月':''))
  }else if(text==='– Present')add(nodes.currentNode,' 至今')
  else if(text==='(expected)')add(nodes.currentNode,'（预计）')
  else if(text.includes('Microcontroller programming'))add(nodes.currentNode,'RISC-V / 微控制器编程')
 }
 return cn=>{
  document.documentElement.lang=cn?'zh-CN':'en'
  entries.forEach(([node,en,ch])=>node.textContent=cn?ch:en)
  document.querySelectorAll('[data-title]').forEach(el=>{
   el.dataset.en??=el.title
   el.title=cn?el.dataset.title:el.dataset.en
   el.setAttribute('aria-label',el.title)
  })
 }
}
