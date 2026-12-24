CK=['lesson/kit.js','lesson/ctl_kit.js']
# the trainer's running air handler inside a lesson: model, drawings and tools of /controls/, with lesson/hx_pre.js in front and lesson/ctl_run.js behind
CTP=['lesson/kit.js','heat_art.js','lesson/hx_pre.js','hx_core.js','ctl_sim.js','ctl_art.js','ctl.js','lesson/run.js','lesson/hx_run.js','lesson/plot.js','lesson/ctl_run.js']
L=[('ctl-pneu','Pneumatic basics: main air, thermostat, branch air','controls/pneumatic-basics',CTP+['lesson/ctl_pneu.js'])]
L+=[('ctl-spring','Normally open, normally closed and spring ranges','controls/spring-ranges',CTP+['lesson/ctl_spring.js'])]
L+=[('ctl-seq','Sequencing heating and cooling on one signal','controls/sequencing',CTP+['lesson/ctl_seq.js'])]
L+=[('ctl-ddc','DDC points: AI, DI, AO and DO','controls/ddc-points',CTP+['lesson/ctl_ddc.js'])]
L+=[('ctl-sig','Sensors and signals: thermistors, RTDs, volts and 4-20 mA','controls/sensors-and-signals',CTP+['lesson/sig_sim.js','lesson/sig_art.js','lesson/ctl_sig.js'])]
L+=[('ctl-pid','PID control loops','controls/pid',CTP+['pid_sim.js','pid_art.js','loop_sim.js','loop_art.js','loop.js','loop_parts.js','lesson/pid_room.js','lesson/loop_run.js','lesson/pid_jobs.js','lesson/ctl_pid.js'])]
