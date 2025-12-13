<template>
    <a href="https://www.makeit.vip" target="_blank">
        <img
            class="logo"
            alt="makeit.vip's logo"
            src="/logo-combine-no-rgb.png" />
    </a>
    <video class="video" id="video" ref="video" autoplay v-if="!iphone"></video>
    <div class="photograph" v-if="iphone">
        <a-button type="danger" size="large">拍照 - 扫描解析二维码 / 条形码</a-button>
        <input class="file" type="file" ref="camera" capture="camera" accept="image/*" @change="change" />
        <img id="preview" alt="preview" v-if="preview" />
    </div>
    <a-modal v-model:visible="modalVisible" centered title="温馨提示：扫描解析成功" okText="刷新后再次进行识别操作" cancelText="关闭" @ok="reload" @cancel="cancel">
        <p>扫描结果：<a :href="content" target="_blank">{{ content }}</a></p>
        <p>扫描时间：{{ time }}</p>
    </a-modal>
</template>

<script lang="ts">
    import { defineComponent, ref } from 'vue'
    import { BrowserMultiFormatReader } from '@zxing/library'
    import { notification } from 'ant-design-vue'

    export default defineComponent({
        
        setup() {
            const iphone = ref(false)
            const errMsg = ref('')
            const time = ref(null)
            const content = ref(null)
            const preview = ref(false)
            const modalVisible = ref(false)
            const reader = new BrowserMultiFormatReader()
            return {iphone, errMsg, time, content, preview, modalVisible, reader}
        },

        methods: {
            async openCamera() {
                notification.success({
                    message: '正在执行',
                    description: '尝试拉起摄像头',
                    duration: 0
                })
                if (!navigator.mediaDevices) {
                    notification.destroy()
                    this.iphone = true
                    notification.success({
                        message: '请手动开启摄像头',
                        description: 'iPhone 系列手机，除了 Safari 自带浏览器支持外，其它任何浏览器不支持设置网站权限，采用折中的拍照识别方式，识别正确率比较低',
                        duration: 0
                    })
                } else {
                    this.reader.listVideoInputDevices().then((devices) => {
                        if (devices.length <= 0) {
                            notification.destroy();
                            notification.warning({
                                message: '当前没有可用的摄像头设备',
                                description: '请检查摄像头是否正常工作',
                                duration: 0
                            })
                        } else {
                            let id = devices[0].deviceId
                            for (let i = 0; i < devices.length; i++) {
                                if (
                                    devices[i].label.indexOf('back') !== -1 ||
                                    devices[i].label.indexOf('RGB') !== -1
                                ) {
                                    id = devices[i].deviceId
                                    break
                                }
                            }
                            this.decode(id)
                        }
                    }).catch((err) => {
                        this.errMsg = err
                        notification.destroy()
                        notification.error({
                            message: err,
                            duration: 0
                        })
                    })
                }
            },

            decode(id: any) {
                this.reader.reset()
                notification.destroy()
                notification.success({
                    message: '正在执行',
                    description: '尝试识别，请对准摄像头',
                    duration: 0
                })
                this.reader.decodeOnceFromVideoDevice(id, 'video').then((res) => {
                    notification.destroy()
                    this.content = res.text
                    this.time = new Date(res.timestamp)
                    this.modalVisible = true
                }).catch((err) => {
                    notification.destroy()
                    this.$message.error({
                        message: '识别失败',
                        description: '请刷新后再次尝试',
                        duration: 0
                    })
                    this.errMsg = err
                })
            },

            decodeFromImage() {
                const image = document.getElementById('preview') as HTMLImageElement
                this.reader.decodeFromImage(image).then((res) => {
                    notification.destroy()
                    this.content = res.text
                    this.time = new Date(res.timestamp)
                    this.modalVisible = true
                }).catch((err) => {
                    notification.destroy()
                    notification.error({
                        message: '识别失败',
                        description: '请刷新后再试',
                        duration: 0
                    })
                    this.errMsg = err
                })
            },

            change() {
                const vm = this
                notification.success({
                    message: '正在执行',
                    description: '识别图片中，请稍候 ...',
                    duration: 0
                })
                const files = (this.$refs.camera as any).files
                const file = files[files.length - 1]
                const reader = new FileReader()
                reader.onload = (e: any) => {
                    this.preview = true
                    vm.$nextTick(() => {
                        const image = document.getElementById('preview') as HTMLInputElement
                        if (image) image.src = e.target.result
                        this.decodeFromImage()
                    })
                }
                reader.readAsDataURL(file)
            },

            reload() {
                window.location.reload()
            },

            cancel() {
                notification.success({
                    message: '上次扫描解析成功',
                    description: '请刷新后再次尝试识别',
                    duration: 0
                })
            }
        },

        mounted() {this.openCamera()}
    })
</script>