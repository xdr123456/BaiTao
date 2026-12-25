<template>
  <el-dialog :title="title" v-model="dialogVisible">
    <el-table
      :data="logData"
      border
      style="width: 100%"
      size="small"
      height="calc(100vh - 288px)"
    >
      <el-table-column prop="logTitle" label="操作类型"></el-table-column>
      <el-table-column prop="logContent" label="日志内容" width="200px">
        <template #default="scope">
          {{ scope.row.logContent }}
        </template>
      </el-table-column>
      <el-table-column label="操作人">
        <template #default="scope">
          {{
            $common.formatListData(
              scope.row.operationUserId,
              "userName",
              "userId",
              userList
            )
          }}
        </template>
      </el-table-column>
      <el-table-column prop="operationTime" label="操作时间">
        <template #default="scope">
          {{ $common.formatListTime(scope.row.operationTime) }}
        </template>
      </el-table-column>
    </el-table>
    <div class="titleList">
      <el-pagination
        @size-change="logChange"
        @current-change="logCurrentChange"
        :current-page="logPageNum"
        :page-sizes="[5, 10, 20, 50, 100, 500, 1000]"
        :page-size="logPageSize"
        layout="total, prev, pager, next, sizes,jumper"
        :total="logTotal"
      >
      </el-pagination>
    </div>
  </el-dialog>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { queryUserList } from "@/api/data/index";
const props = defineProps({ title: { type: String, default: '日志' } })
const dialogVisible = ref(false)
const logData = ref([])
const logPageNum = ref(1)
const logPageSize = ref(5)
const logTotal = ref(0)
const tableObj = ref({})
const evt = ref()
const userList = ref([])
function setVisible(obj, event) {
  dialogVisible.value = true
  tableObj.value = obj.tableObj
  evt.value = event
  getLogList()
}
function logChange(value) {
  logPageSize.value = value
  getLogList()
}
function logCurrentChange(value) {
  logPageNum.value = value
  getLogList()
}
function getLogList() {
  evt.value && evt.value({
    urlParams: { currPage: logPageNum.value, pageSize: logPageSize.value },
    data: tableObj.value
  }).then(response => {
    logData.value = response.rows || []
    logTotal.value = response.total
  })
}
function getUserList() {
  queryUserList().then(response => { userList.value = response })
}
onMounted(getUserList)
</script>

<style scoped>
.titleList {
  text-align: center;
  line-height: 50px;
  padding-top: 20px;
  border: 1px solid #e8e8e8;
  border-top: none;
}
</style>
