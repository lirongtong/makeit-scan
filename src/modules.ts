import { App } from 'vue'
import 'ant-design-vue/lib/notification/style/index.less'
import 'ant-design-vue/lib/modal/style/index.less'
import 'ant-design-vue/lib/button/style/index.less'
import { notification, Modal, Button } from 'ant-design-vue'

const components = { notification, Modal, Button } as any
const antd = {
    install(app: App) {
        app.config.globalProperties.$notification = notification
        Object.keys(components).forEach((name) => {
            app.use(components[name])
        })
    }
}
export default antd